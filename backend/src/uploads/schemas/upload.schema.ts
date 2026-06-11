import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type UploadDocument = HydratedDocument<Upload>;

@Schema({ timestamps: true, collection: 'uploads' })
export class Upload {
  @Prop({ required: true })
  originalFilename: string;

  @Prop({ required: true })
  storageKey: string;

  @Prop({ required: true })
  url: string;

  @Prop({ default: '' })
  mimeType: string;

  /** Logical file type: zip | icon | doc | preview | app-image */
  @Prop({ default: 'other' })
  fileType: string;

  @Prop({ default: 0 })
  size: number;

  @Prop({ type: Types.ObjectId, ref: 'User', default: null })
  uploadedBy: Types.ObjectId | null;

  /** Where this asset is referenced (entityType + entityId), for the "Used By" column. */
  @Prop({
    type: [{ entityType: String, entityId: Types.ObjectId }],
    default: [],
  })
  usedBy: { entityType: string; entityId: Types.ObjectId }[];
}

export const UploadSchema = SchemaFactory.createForClass(Upload);
