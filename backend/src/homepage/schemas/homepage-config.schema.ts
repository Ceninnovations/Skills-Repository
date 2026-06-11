import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { PickType } from '../../common/enums';

export type HomepageConfigDocument = HydratedDocument<HomepageConfig>;

@Schema({ _id: false })
export class HomepageSection {
  @Prop({ required: true })
  key: string;

  @Prop({ required: true })
  title: string;

  @Prop({ default: true })
  enabled: boolean;

  @Prop({ default: 0 })
  sortOrder: number;
}

@Schema({ _id: false })
export class SidebarConfig {
  @Prop({ default: true })
  recentlyAddedEnabled: boolean;

  @Prop({ default: true })
  featuredThisWeekEnabled: boolean;

  @Prop({ default: true })
  chadsPicksEnabled: boolean;

  @Prop({ default: 6 })
  recentlyAddedLimit: number;
}

/** A polymorphic reference for Chad's Picks — can point at a skill OR an app. */
@Schema({ _id: false })
export class PickRef {
  @Prop({ type: String, enum: PickType, required: true })
  type: PickType;

  @Prop({ type: Types.ObjectId, required: true })
  id: Types.ObjectId;
}

@Schema({ timestamps: true, collection: 'homepage_config' })
export class HomepageConfig {
  /** Singleton key so we always upsert the one config doc. */
  @Prop({ default: 'singleton', unique: true })
  key: string;

  @Prop({ type: [HomepageSection], default: [] })
  sections: HomepageSection[];

  /** Source of truth for the Chad's Skills section (membership + order). */
  @Prop({ type: [{ type: Types.ObjectId, ref: 'Skill' }], default: [] })
  chadsSkillIds: Types.ObjectId[];

  /** Admin-selected "Featured This Week" (replaces fake "trending"). */
  @Prop({ type: [{ type: Types.ObjectId, ref: 'Skill' }], default: [] })
  featuredThisWeekSkillIds: Types.ObjectId[];

  /** Titanium Suite section membership + order. */
  @Prop({ type: [{ type: Types.ObjectId, ref: 'TitaniumApp' }], default: [] })
  featuredTitaniumAppIds: Types.ObjectId[];

  /** Chad's Picks — mixed list of skills and apps (right sidebar). */
  @Prop({ type: [PickRef], default: [] })
  chadsPicks: PickRef[];

  @Prop({ type: SidebarConfig, default: () => ({}) })
  rightSidebar: SidebarConfig;
}

export const HomepageConfigSchema = SchemaFactory.createForClass(HomepageConfig);
