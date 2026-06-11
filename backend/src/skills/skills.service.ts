import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { Skill, SkillDocument } from './schemas/skill.schema';
import { Category, CategoryDocument } from '../categories/schemas/category.schema';
import { CreateSkillDto, QuerySkillsDto, UpdateSkillDto } from './dto/skill.dto';
import { SkillStatus } from '../common/enums';
import { slugify } from '../common/util/slug';

@Injectable()
export class SkillsService {
  constructor(
    @InjectModel(Skill.name) private readonly skillModel: Model<SkillDocument>,
    @InjectModel(Category.name) private readonly categoryModel: Model<CategoryDocument>,
  ) {}

  private sortSpec(sort?: string): Record<string, 1 | -1> {
    switch (sort) {
      case 'oldest':
        return { createdAt: 1 };
      case 'az':
        return { name: 1 };
      case 'manual':
        return { sortOrder: 1, name: 1 };
      case 'newest':
      default:
        return { publishedAt: -1, createdAt: -1 };
    }
  }

  /** Builds the Mongo filter shared by public + admin queries. */
  private async buildFilter(q: QuerySkillsDto, publicOnly: boolean) {
    const filter: FilterQuery<SkillDocument> = {};

    if (publicOnly) {
      filter.status = SkillStatus.Published;
    } else if (q.status) {
      filter.status = q.status;
    }

    if (q.category) {
      const cat = await this.categoryModel.findOne({ slug: q.category }).lean().exec();
      filter.categoryId = cat ? cat._id : new Types.ObjectId();
    }
    if (q.chadRecommended) filter['badges.chadRecommended'] = true;
    if (q.premium) filter['badges.premium'] = true;
    if (q.official) filter['badges.official'] = true;
    if (q.q) filter.$text = { $search: q.q };

    return filter;
  }

  async findPublic(q: QuerySkillsDto) {
    return this.paginate(await this.buildFilter(q, true), q);
  }

  async findAllAdmin(q: QuerySkillsDto) {
    return this.paginate(await this.buildFilter(q, false), q);
  }

  private async paginate(filter: FilterQuery<SkillDocument>, q: QuerySkillsDto) {
    const page = q.page ?? 1;
    const limit = Math.min(q.limit ?? 24, 100);
    const [items, total] = await Promise.all([
      this.skillModel
        .find(filter)
        .sort(this.sortSpec(q.sort))
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('categoryId', 'name slug color icon')
        .lean()
        .exec(),
      this.skillModel.countDocuments(filter).exec(),
    ]);
    return { items, total, page, limit, pages: Math.ceil(total / limit) };
  }

  async findBySlug(slug: string) {
    const skill = await this.skillModel
      .findOne({ slug, status: SkillStatus.Published })
      .populate('categoryId', 'name slug color icon')
      .populate('relatedSkillIds', 'name slug iconUrl shortDescription')
      .exec();
    if (!skill) throw new NotFoundException('Skill not found');
    return skill;
  }

  async findByIdAdmin(id: string) {
    const skill = await this.skillModel.findById(id).populate('categoryId').exec();
    if (!skill) throw new NotFoundException('Skill not found');
    return skill;
  }

  async create(dto: CreateSkillDto) {
    const slug = dto.slug ? slugify(dto.slug) : slugify(dto.name);
    await this.assertSlugFree(slug);
    const doc: any = { ...dto, slug, categoryId: new Types.ObjectId(dto.categoryId) };
    if (dto.status === SkillStatus.Published) {
      this.assertPublishable(doc);
      doc.publishedAt = new Date();
    }
    return this.skillModel.create(doc);
  }

  async update(id: string, dto: UpdateSkillDto) {
    const update: Record<string, unknown> = { ...dto };
    if (dto.slug) {
      update.slug = slugify(dto.slug);
      await this.assertSlugFree(update.slug as string, id);
    }
    if (dto.categoryId) update.categoryId = new Types.ObjectId(dto.categoryId);
    const skill = await this.skillModel.findByIdAndUpdate(id, update, { new: true }).exec();
    if (!skill) throw new NotFoundException('Skill not found');
    return skill;
  }

  async publish(id: string) {
    const skill = await this.skillModel.findById(id).exec();
    if (!skill) throw new NotFoundException('Skill not found');
    this.assertPublishable(skill);
    skill.status = SkillStatus.Published;
    if (!skill.publishedAt) skill.publishedAt = new Date();
    await skill.save();
    return skill;
  }

  async unpublish(id: string) {
    const skill = await this.skillModel
      .findByIdAndUpdate(id, { status: SkillStatus.Draft }, { new: true })
      .exec();
    if (!skill) throw new NotFoundException('Skill not found');
    return skill;
  }

  async duplicate(id: string) {
    const original = await this.skillModel.findById(id).lean().exec();
    if (!original) throw new NotFoundException('Skill not found');
    const { _id, createdAt, updatedAt, ...rest } = original as any;
    let slug = `${original.slug}-copy`;
    let n = 1;
    while (await this.skillModel.exists({ slug })) {
      slug = `${original.slug}-copy-${++n}`;
    }
    return this.skillModel.create({
      ...rest,
      name: `${original.name} (Copy)`,
      slug,
      status: SkillStatus.Draft,
      publishedAt: null,
    });
  }

  async remove(id: string) {
    const deleted = await this.skillModel.findByIdAndDelete(id).exec();
    if (!deleted) throw new NotFoundException('Skill not found');
    return { success: true };
  }

  /** Spec §25 publishing rules. */
  private assertPublishable(skill: Partial<Skill>) {
    const missing: string[] = [];
    if (!skill.name) missing.push('name');
    if (!skill.slug) missing.push('slug');
    if (!skill.categoryId) missing.push('category');
    if (!skill.shortDescription) missing.push('shortDescription');
    if (!skill.iconUrl && !skill.icon) missing.push('icon');
    if (!skill.zipFileUrl && !skill.externalUrl) missing.push('zipFileUrl or externalUrl');
    if (missing.length) {
      throw new BadRequestException(`Cannot publish — missing: ${missing.join(', ')}`);
    }
  }

  private async assertSlugFree(slug: string, exceptId?: string) {
    const existing = await this.skillModel.findOne({ slug }).exec();
    if (existing && existing.id !== exceptId) {
      throw new BadRequestException(`Slug "${slug}" is already in use`);
    }
  }
}
