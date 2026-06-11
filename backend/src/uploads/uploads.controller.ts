import {
  BadRequestException,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { ApiTags } from '@nestjs/swagger';
import { UploadsService } from './uploads.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { slugify } from '../common/util/slug';

const ALLOWED_MIME = new Set([
  'application/zip',
  'application/x-zip-compressed',
  'image/png',
  'image/jpeg',
  'image/svg+xml',
  'image/webp',
  'application/pdf',
  'text/markdown',
]);

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';
const MAX_SIZE = 50 * 1024 * 1024; // 50 MB

@ApiTags('uploads')
@Controller('api/admin/uploads')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UploadsController {
  constructor(private readonly uploads: UploadsService) {}

  @Roles(Role.Editor)
  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_SIZE },
      storage: diskStorage({
        destination: UPLOAD_DIR,
        filename: (_req, file, cb) => {
          const ext = extname(file.originalname).toLowerCase();
          const base = slugify(file.originalname.replace(ext, '')) || 'file';
          const suffix = `${Date.now().toString(36)}-${Math.round(Math.random() * 1e6).toString(36)}`;
          cb(null, `${base}-${suffix}${ext}`);
        },
      }),
      fileFilter: (_req, file, cb) => {
        if (!ALLOWED_MIME.has(file.mimetype)) {
          return cb(
            new BadRequestException(`Disallowed file type: ${file.mimetype}`),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: AuthUser,
    @Req() req: any,
  ) {
    if (!file) throw new BadRequestException('No file provided');
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const url = `${baseUrl}/uploads/${file.filename}`;
    return this.uploads.record({
      originalFilename: file.originalname,
      storageKey: file.filename,
      url,
      mimeType: file.mimetype,
      size: file.size,
      uploadedBy: user.userId,
    });
  }

  @Roles(Role.Viewer)
  @Get()
  findAll() {
    return this.uploads.findAll();
  }

  @Roles(Role.Admin)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.uploads.remove(id);
  }
}
