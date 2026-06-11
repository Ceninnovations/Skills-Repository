import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { SkillsService } from './skills.service';
import { CreateSkillDto, QuerySkillsDto, UpdateSkillDto } from './dto/skill.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums';

@ApiTags('skills')
@Controller()
export class SkillsController {
  constructor(private readonly skills: SkillsService) {}

  // ---- Public ----
  @Get('api/skills')
  findPublic(@Query() q: QuerySkillsDto) {
    return this.skills.findPublic(q);
  }

  @Get('api/skills/:slug')
  findBySlug(@Param('slug') slug: string) {
    return this.skills.findBySlug(slug);
  }

  // ---- Admin ----
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Viewer)
  @Get('api/admin/skills')
  findAll(@Query() q: QuerySkillsDto) {
    return this.skills.findAllAdmin(q);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Viewer)
  @Get('api/admin/skills/:id')
  findById(@Param('id') id: string) {
    return this.skills.findByIdAdmin(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Editor)
  @Post('api/admin/skills')
  create(@Body() dto: CreateSkillDto) {
    return this.skills.create(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Editor)
  @Patch('api/admin/skills/:id')
  update(@Param('id') id: string, @Body() dto: UpdateSkillDto) {
    return this.skills.update(id, dto);
  }

  // Publish/unpublish require Admin (Editors can only manage drafts — spec §18).
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin)
  @Post('api/admin/skills/:id/publish')
  publish(@Param('id') id: string) {
    return this.skills.publish(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin)
  @Post('api/admin/skills/:id/unpublish')
  unpublish(@Param('id') id: string) {
    return this.skills.unpublish(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Editor)
  @Post('api/admin/skills/:id/duplicate')
  duplicate(@Param('id') id: string) {
    return this.skills.duplicate(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin)
  @Delete('api/admin/skills/:id')
  remove(@Param('id') id: string) {
    return this.skills.remove(id);
  }
}
