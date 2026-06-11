import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { CategoryStatus } from '../../common/enums';

export type CategoryDocument = HydratedDocument<Category>;

@Schema({ timestamps: true, collection: 'categories' })
export class Category {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug: string;

  @Prop({ default: '' })
  icon: string;

  @Prop({ default: '#2563EB' })
  color: string;

  @Prop({ default: '' })
  description: string;

  @Prop({ default: 0 })
  sortOrder: number;

  @Prop({ type: String, enum: CategoryStatus, default: CategoryStatus.Active })
  status: CategoryStatus;
}

export const CategorySchema = SchemaFactory.createForClass(Category);
