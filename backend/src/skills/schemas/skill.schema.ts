import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { SkillStatus } from '../../common/enums';

export type SkillDocument = HydratedDocument<Skill>;

@Schema({ _id: false })
export class SkillRequirements {
  @Prop({ type: [String], default: [] })
  apiKeys: string[];

  @Prop({ type: [String], default: [] })
  accounts: string[];

  @Prop({ type: [String], default: [] })
  environmentVariables: string[];

  @Prop({ default: '' })
  setupInstructions: string;

  @Prop({ default: '' })
  compatibilityNotes: string;

  /** Minimum OpenClaw/Hermes version, if relevant (spec §10). */
  @Prop({ default: '' })
  minPlatformVersion: string;
}

@Schema({ _id: false })
export class SkillBadges {
  @Prop({ default: false })
  chadRecommended: boolean;

  @Prop({ default: false })
  premium: boolean;

  @Prop({ default: false })
  official: boolean;

  @Prop({ default: false })
  isNew: boolean;
}

@Schema({ _id: false })
export class SkillVersion {
  @Prop({ required: true })
  version: string;

  @Prop({ default: '' })
  releaseNotes: string;

  @Prop({ type: Date, default: null })
  publishedAt: Date | null;
}

@Schema({ _id: false })
export class SkillSeo {
  @Prop({ default: '' })
  metaTitle: string;

  @Prop({ default: '' })
  metaDescription: string;

  @Prop({ default: '' })
  ogImageUrl: string;
}

@Schema({ timestamps: true, collection: 'skills' })
export class Skill {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug: string;

  @Prop({ type: Types.ObjectId, ref: 'Category', required: true, index: true })
  categoryId: Types.ObjectId;

  @Prop({ default: '' })
  shortDescription: string;

  @Prop({ default: '' })
  longDescription: string;

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ type: [String], default: [] })
  useCases: string[];

  // Branding
  @Prop({ default: '' })
  iconUrl: string;

  /** Emoji icon (from imported catalog), shown when no iconUrl image is set. */
  @Prop({ default: '' })
  icon: string;

  /** Tailwind bg-* color class from the source catalog (optional tint). */
  @Prop({ default: '' })
  colorClass: string;

  @Prop({ default: '' })
  cardImageUrl: string;

  @Prop({ default: '' })
  badgeColor: string;

  // Package / files
  @Prop({ default: '' })
  zipFileUrl: string;

  @Prop({ default: '' })
  externalUrl: string;

  @Prop({ default: '' })
  documentationUrl: string;

  @Prop({ default: '1.0.0' })
  version: string;

  @Prop({ default: '' })
  releaseNotes: string;

  @Prop({ type: [SkillVersion], default: [] })
  versions: SkillVersion[];

  @Prop({ type: SkillRequirements, default: () => ({}) })
  requirements: SkillRequirements;

  @Prop({ type: SkillBadges, default: () => ({}) })
  badges: SkillBadges;

  @Prop({ type: SkillSeo, default: () => ({}) })
  seo: SkillSeo;

  @Prop({ type: String, enum: SkillStatus, default: SkillStatus.Draft, index: true })
  status: SkillStatus;

  @Prop({ default: 0 })
  sortOrder: number;

  @Prop({ type: Date, default: null })
  publishedAt: Date | null;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Skill' }], default: [] })
  relatedSkillIds: Types.ObjectId[];
}

export const SkillSchema = SchemaFactory.createForClass(Skill);

// Full-text search across name, descriptions, and tags (spec §24).
SkillSchema.index({
  name: 'text',
  shortDescription: 'text',
  longDescription: 'text',
  tags: 'text',
});
