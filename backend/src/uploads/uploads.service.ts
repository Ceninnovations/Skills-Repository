import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Upload, UploadDocument } from './schemas/upload.schema';

const TYPE_BY_MIME: Record<string, string> = {
  'application/zip': 'zip',
  'application/x-zip-compressed': 'zip',
  'image/png': 'icon',
  'image/jpeg': 'icon',
  'image/svg+xml': 'icon',
  'image/webp': 'icon',
  'application/pdf': 'doc',
  'text/markdown': 'doc',
};

@Injectable()
export class UploadsService {
  constructor(
    @InjectModel(Upload.name) private readonly uploadModel: Model<UploadDocument>,
  ) {}

  async record(params: {
    originalFilename: string;
    storageKey: string;
    url: string;
    mimeType: string;
    size: number;
    uploadedBy?: string;
  }) {
    return this.uploadModel.create({
      ...params,
      fileType: TYPE_BY_MIME[params.mimeType] ?? 'other',
      uploadedBy: params.uploadedBy ? new Types.ObjectId(params.uploadedBy) : null,
    });
  }

  findAll() {
    return this.uploadModel
      .find()
      .sort({ createdAt: -1 })
      .populate('uploadedBy', 'name email')
      .lean()
      .exec();
  }

  async remove(id: string) {
    const deleted = await this.uploadModel.findByIdAndDelete(id).exec();
    if (!deleted) throw new NotFoundException('Upload not found');
    return { success: true };
  }
}
