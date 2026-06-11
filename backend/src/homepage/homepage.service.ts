import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  HomepageConfig,
  HomepageConfigDocument,
} from './schemas/homepage-config.schema';
import { Skill, SkillDocument } from '../skills/schemas/skill.schema';
import {
  TitaniumApp,
  TitaniumAppDocument,
} from '../titanium-apps/schemas/titanium-app.schema';
import { CategoriesService } from '../categories/categories.service';
import { UpdateHomepageDto } from './dto/homepage.dto';
import { AppStatus, PickType, SkillStatus } from '../common/enums';

const DEFAULT_SECTIONS = [
  { key: 'chads_skills', title: "Chad's Skills", enabled: true, sortOrder: 1 },
  { key: 'titanium_suite', title: 'Titanium Software Suite', enabled: true, sortOrder: 2 },
  { key: 'categories', title: 'Browse by Category', enabled: true, sortOrder: 3 },
  { key: 'all_skills', title: 'All Skills', enabled: true, sortOrder: 4 },
];

@Injectable()
export class HomepageService {
  constructor(
    @InjectModel(HomepageConfig.name)
    private readonly configModel: Model<HomepageConfigDocument>,
    @InjectModel(Skill.name) private readonly skillModel: Model<SkillDocument>,
    @InjectModel(TitaniumApp.name)
    private readonly appModel: Model<TitaniumAppDocument>,
    private readonly categories: CategoriesService,
  ) {}

  /** Always returns the singleton config, creating it with defaults if absent. */
  async getConfig(): Promise<HomepageConfigDocument> {
    let config = await this.configModel.findOne({ key: 'singleton' }).exec();
    if (!config) {
      config = await this.configModel.create({
        key: 'singleton',
        sections: DEFAULT_SECTIONS,
      });
    }
    return config;
  }

  async updateConfig(dto: UpdateHomepageDto) {
    const update: Record<string, unknown> = { ...dto };
    if (dto.chadsSkillIds) update.chadsSkillIds = dto.chadsSkillIds.map(toId);
    if (dto.featuredThisWeekSkillIds)
      update.featuredThisWeekSkillIds = dto.featuredThisWeekSkillIds.map(toId);
    if (dto.featuredTitaniumAppIds)
      update.featuredTitaniumAppIds = dto.featuredTitaniumAppIds.map(toId);
    if (dto.chadsPicks)
      update.chadsPicks = dto.chadsPicks.map((p) => ({ type: p.type, id: toId(p.id) }));

    return this.configModel
      .findOneAndUpdate({ key: 'singleton' }, update, {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      })
      .exec();
  }

  /** Resolve a list of skill ids to published skill docs, preserving order. */
  private async resolveSkills(ids: Types.ObjectId[]) {
    if (!ids?.length) return [];
    const skills = await this.skillModel
      .find({ _id: { $in: ids }, status: SkillStatus.Published })
      .populate('categoryId', 'name slug color icon')
      .lean()
      .exec();
    return orderByIds(skills, ids);
  }

  private async resolveApps(ids: Types.ObjectId[]) {
    if (!ids?.length) return [];
    const apps = await this.appModel
      .find({ _id: { $in: ids }, status: AppStatus.Active })
      .lean()
      .exec();
    return orderByIds(apps, ids);
  }

  /** The full public homepage payload (spec §22). */
  async getPublicHomepage() {
    const config = await this.getConfig();

    const [
      chadsSkills,
      titaniumApps,
      featuredThisWeek,
      categories,
      allSkills,
      recentlyAdded,
      chadsPicks,
    ] = await Promise.all([
      this.resolveSkills(config.chadsSkillIds),
      // Fall back to status+homepage flag if no explicit selection.
      config.featuredTitaniumAppIds.length
        ? this.resolveApps(config.featuredTitaniumAppIds)
        : this.appModel
            .find({ status: AppStatus.Active, featureOnHomepage: true })
            .sort({ sortOrder: 1 })
            .lean()
            .exec(),
      this.resolveSkills(config.featuredThisWeekSkillIds),
      this.categories.findPublic(),
      this.skillModel
        .find({ status: SkillStatus.Published })
        .sort({ publishedAt: -1, createdAt: -1 })
        .limit(24)
        .populate('categoryId', 'name slug color icon')
        .lean()
        .exec(),
      this.skillModel
        .find({ status: SkillStatus.Published })
        .sort({ publishedAt: -1, createdAt: -1 })
        .limit(config.rightSidebar?.recentlyAddedLimit ?? 6)
        .populate('categoryId', 'name slug color icon')
        .lean()
        .exec(),
      this.resolvePicks(config.chadsPicks),
    ]);

    return {
      config: {
        sections: config.sections,
        rightSidebar: config.rightSidebar,
      },
      chadsSkills,
      titaniumApps,
      featuredThisWeek,
      categories,
      allSkills,
      recentlyAdded,
      chadsPicks,
    };
  }

  /** Resolve polymorphic Chad's Picks into a uniform shape, preserving order. */
  private async resolvePicks(picks: { type: PickType; id: Types.ObjectId }[]) {
    if (!picks?.length) return [];
    const skillIds = picks.filter((p) => p.type === PickType.Skill).map((p) => p.id);
    const appIds = picks.filter((p) => p.type === PickType.App).map((p) => p.id);

    const [skills, apps] = await Promise.all([
      skillIds.length
        ? this.skillModel
            .find({ _id: { $in: skillIds }, status: SkillStatus.Published })
            .populate('categoryId', 'name slug')
            .lean()
            .exec()
        : [],
      appIds.length
        ? this.appModel.find({ _id: { $in: appIds }, status: AppStatus.Active }).lean().exec()
        : [],
    ]);

    const skillMap = new Map(skills.map((s) => [String(s._id), s] as const));
    const appMap = new Map(apps.map((a) => [String(a._id), a] as const));

    return picks
      .map((p) => {
        const found =
          p.type === PickType.Skill ? skillMap.get(String(p.id)) : appMap.get(String(p.id));
        return found ? { type: p.type, item: found } : null;
      })
      .filter(Boolean);
  }
}

function toId(id: string) {
  return new Types.ObjectId(id);
}

function orderByIds<T extends { _id: any }>(docs: T[], ids: Types.ObjectId[]): T[] {
  const map = new Map(docs.map((d) => [String(d._id), d] as const));
  return ids.map((id) => map.get(String(id))).filter(Boolean) as T[];
}
