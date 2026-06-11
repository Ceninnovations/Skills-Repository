import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Category, CategoryDocument } from '../categories/schemas/category.schema';
import { Skill, SkillDocument } from '../skills/schemas/skill.schema';
import {
  TitaniumApp,
  TitaniumAppDocument,
} from '../titanium-apps/schemas/titanium-app.schema';
import {
  HomepageConfig,
  HomepageConfigDocument,
} from '../homepage/schemas/homepage-config.schema';
import { UsersService } from '../users/users.service';
import { PickType, SkillStatus, CategoryStatus, AppStatus } from '../common/enums';
// Real catalog imported from the existing marketplace (see existing-site/build_seed.cjs).
import * as catalog from './catalog.seed.json';

const DEFAULT_SECTIONS = [
  { key: 'chads_skills', title: "Chad's Skills", enabled: true, sortOrder: 1 },
  { key: 'titanium_suite', title: 'Titanium Software Suite', enabled: true, sortOrder: 2 },
  { key: 'categories', title: 'Browse by Category', enabled: true, sortOrder: 3 },
  { key: 'all_skills', title: 'All Skills', enabled: true, sortOrder: 4 },
];

/**
 * Seeds the database on startup ONLY when it is empty. Safe to run against any
 * DB (it no-ops when categories already exist). Critical for the in-memory dev
 * DB, which would otherwise start blank on every boot.
 */
@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger('Seed');

  constructor(
    @InjectModel(Category.name) private readonly categoryModel: Model<CategoryDocument>,
    @InjectModel(Skill.name) private readonly skillModel: Model<SkillDocument>,
    @InjectModel(TitaniumApp.name) private readonly appModel: Model<TitaniumAppDocument>,
    @InjectModel(HomepageConfig.name)
    private readonly configModel: Model<HomepageConfigDocument>,
    private readonly users: UsersService,
    private readonly config: ConfigService,
  ) {}

  async onApplicationBootstrap() {
    await this.seedSuperAdmin();

    const count = await this.categoryModel.estimatedDocumentCount().exec();
    if (count > 0) {
      this.logger.log('Database already seeded — skipping content seed.');
      return;
    }
    await this.seedContent();
  }

  private async seedSuperAdmin() {
    const email = this.config.get<string>('SEED_ADMIN_EMAIL');
    const password = this.config.get<string>('SEED_ADMIN_PASSWORD');
    const name = this.config.get<string>('SEED_ADMIN_NAME') || 'Admin';
    if (!email || !password) return;
    await this.users.ensureSuperAdmin({ name, email, password });
    this.logger.log(`Super admin ready: ${email}`);
  }

  private async seedContent() {
    this.logger.log('Seeding marketplace content…');

    const categories = await this.categoryModel.insertMany(
      catalog.categories.map((c) => ({ ...c, status: CategoryStatus.Active })),
    );
    const catBySlug = new Map(categories.map((c) => [c.slug, c._id as Types.ObjectId]));

    const skillDocs = catalog.skills.map((s, i) => ({
      name: s.name,
      slug: s.slug,
      categoryId: catBySlug.get(s.categorySlug),
      shortDescription: s.shortDescription,
      longDescription: s.longDescription,
      tags: s.tags,
      icon: s.icon,
      colorClass: s.colorClass,
      zipFileUrl: s.zipFileUrl,
      version: '1.0.0',
      badges: s.badges,
      status: SkillStatus.Published,
      publishedAt: new Date(Date.now() - i * 3600_000),
      sortOrder: s.sortOrder,
    }));
    const skills = await this.skillModel.insertMany(skillDocs);
    const skillBySlug = new Map(skills.map((s) => [s.slug, s._id as Types.ObjectId]));

    const apps = await this.appModel.insertMany(
      catalog.titaniumApps.map((a) => ({ ...a, status: AppStatus.Active })),
    );
    const appBySlug = new Map(apps.map((a) => [a.slug, a._id as Types.ObjectId]));

    const h = catalog.homepage;
    const chadsSkillIds = h.chadsSkillSlugs.map((s) => skillBySlug.get(s)).filter(Boolean);
    const featuredThisWeekSkillIds = h.featuredThisWeekSlugs
      .map((s) => skillBySlug.get(s))
      .filter(Boolean);
    const featuredTitaniumAppIds = h.titaniumAppSlugs
      .map((s) => appBySlug.get(s))
      .filter(Boolean);
    const chadsPicks = h.chadsPicks
      .map((p) => ({
        type: p.type === 'app' ? PickType.App : PickType.Skill,
        id: p.type === 'app' ? appBySlug.get(p.slug) : skillBySlug.get(p.slug),
      }))
      .filter((p) => p.id);

    await this.configModel.create({
      key: 'singleton',
      sections: DEFAULT_SECTIONS,
      chadsSkillIds,
      featuredThisWeekSkillIds,
      featuredTitaniumAppIds,
      chadsPicks,
    });

    this.logger.log(
      `Seeded ${categories.length} categories, ${skills.length} skills, ${apps.length} apps.`,
    );
  }
}
