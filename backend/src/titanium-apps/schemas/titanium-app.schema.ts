import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { AppStatus } from '../../common/enums';

export type TitaniumAppDocument = HydratedDocument<TitaniumApp>;

@Schema({ timestamps: true, collection: 'titanium_apps' })
export class TitaniumApp {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug: string;

  @Prop({ default: '' })
  iconUrl: string;

  /** Emoji icon from the imported catalog. */
  @Prop({ default: '' })
  icon: string;

  @Prop({ default: '' })
  shortDescription: string;

  @Prop({ default: '' })
  longDescription: string;

  @Prop({ type: [String], default: [] })
  featureTags: string[];

  @Prop({ default: '' })
  applicationUrl: string;

  @Prop({ default: 'Open Application' })
  buttonLabel: string;

  /** Card gradient / accent color for the premium suite cards. */
  @Prop({ default: '' })
  accentColor: string;

  @Prop({ type: String, enum: AppStatus, default: AppStatus.Active })
  status: AppStatus;

  @Prop({ default: false })
  featureOnHomepage: boolean;

  @Prop({ default: 0 })
  sortOrder: number;
}

export const TitaniumAppSchema = SchemaFactory.createForClass(TitaniumApp);
