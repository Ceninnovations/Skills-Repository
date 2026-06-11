import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Category, CategoryDocument } from './schemas/category.schema';
import { Skill, SkillDocument } from '../skills/schemas/skill.schema';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';
import { CategoryStatus } from '../common/enums';
import { slugify } from '../common/util/slug';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name) private readonly categoryModel: Model<CategoryDocument>,
    @InjectModel(Skill.name) private readonly skillModel: Model<SkillDocument>,
  ) {}

  /** Public list — active only, with live skill counts. */
  async findPublic() {
    const categories = await this.categoryModel
      .find({ status: CategoryStatus.Active })
      .sort({ sortOrder: 1, name: 1 })
      .lean()
      .exec();
    return this.withSkillCounts(categories);
  }

  /** Admin list — all categories, with skill counts. */
  async findAll() {
    const categories = await this.categoryModel
      .find()
      .sort({ sortOrder: 1, name: 1 })
      .lean()
      .exec();
    return this.withSkillCounts(categories);
  }

  private async withSkillCounts(categories: any[]) {
    const counts = await this.skillModel.aggregate([
      { $group: { _id: '$categoryId', count: { $sum: 1 } } },
    ]);
    const map = new Map(counts.map((c) => [String(c._id), c.count] as const));
    return categories.map((c) => ({ ...c, skillCount: map.get(String(c._id)) ?? 0 }));
  }

  async findBySlug(slug: string) {
    const category = await this.categoryModel.findOne({ slug }).exec();
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async create(dto: CreateCategoryDto) {
    const slug = dto.slug ? slugify(dto.slug) : slugify(dto.name);
    await this.assertSlugFree(slug);
    return this.categoryModel.create({ ...dto, slug });
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const update: Record<string, unknown> = { ...dto };
    if (dto.slug) {
      update.slug = slugify(dto.slug);
      await this.assertSlugFree(update.slug as string, id);
    }
    const category = await this.categoryModel
      .findByIdAndUpdate(id, update, { new: true })
      .exec();
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async remove(id: string, moveToCategoryId?: string) {
    const skillCount = await this.skillModel
      .countDocuments({ categoryId: new Types.ObjectId(id) })
      .exec();

    if (skillCount > 0) {
      if (!moveToCategoryId) {
        throw new BadRequestException(
          'Category has skills. Disable it instead, or pass moveToCategoryId to reassign skills first.',
        );
      }
      await this.skillModel
        .updateMany(
          { categoryId: new Types.ObjectId(id) },
          { categoryId: new Types.ObjectId(moveToCategoryId) },
        )
        .exec();
    }

    const deleted = await this.categoryModel.findByIdAndDelete(id).exec();
    if (!deleted) throw new NotFoundException('Category not found');
    return { success: true };
  }

  private async assertSlugFree(slug: string, exceptId?: string) {
    const existing = await this.categoryModel.findOne({ slug }).exec();
    if (existing && existing.id !== exceptId) {
      throw new BadRequestException(`Slug "${slug}" is already in use`);
    }
  }
}
