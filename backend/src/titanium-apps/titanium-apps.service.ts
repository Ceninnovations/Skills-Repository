import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { TitaniumApp, TitaniumAppDocument } from './schemas/titanium-app.schema';
import { CreateTitaniumAppDto, UpdateTitaniumAppDto } from './dto/titanium-app.dto';
import { AppStatus } from '../common/enums';
import { slugify } from '../common/util/slug';

@Injectable()
export class TitaniumAppsService {
  constructor(
    @InjectModel(TitaniumApp.name) private readonly appModel: Model<TitaniumAppDocument>,
  ) {}

  /** Public: active + homepage-featured only (spec §25). */
  findPublic() {
    return this.appModel
      .find({ status: AppStatus.Active, featureOnHomepage: true })
      .sort({ sortOrder: 1, name: 1 })
      .lean()
      .exec();
  }

  findAll() {
    return this.appModel.find().sort({ sortOrder: 1, name: 1 }).lean().exec();
  }

  async create(dto: CreateTitaniumAppDto) {
    const slug = dto.slug ? slugify(dto.slug) : slugify(dto.name);
    await this.assertSlugFree(slug);
    return this.appModel.create({ ...dto, slug });
  }

  async update(id: string, dto: UpdateTitaniumAppDto) {
    const update: Record<string, unknown> = { ...dto };
    if (dto.slug) {
      update.slug = slugify(dto.slug);
      await this.assertSlugFree(update.slug as string, id);
    }
    const app = await this.appModel.findByIdAndUpdate(id, update, { new: true }).exec();
    if (!app) throw new NotFoundException('Titanium app not found');
    return app;
  }

  async remove(id: string) {
    const deleted = await this.appModel.findByIdAndDelete(id).exec();
    if (!deleted) throw new NotFoundException('Titanium app not found');
    return { success: true };
  }

  private async assertSlugFree(slug: string, exceptId?: string) {
    const existing = await this.appModel.findOne({ slug }).exec();
    if (existing && existing.id !== exceptId) {
      throw new BadRequestException(`Slug "${slug}" is already in use`);
    }
  }
}
