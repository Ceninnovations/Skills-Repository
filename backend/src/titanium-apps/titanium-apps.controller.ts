import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TitaniumAppsService } from './titanium-apps.service';
import {
  CreateTitaniumAppDto,
  UpdateTitaniumAppDto,
} from './dto/titanium-app.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums';

@ApiTags('titanium-apps')
@Controller()
export class TitaniumAppsController {
  constructor(private readonly apps: TitaniumAppsService) {}

  @Get('api/titanium-apps')
  findPublic() {
    return this.apps.findPublic();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Viewer)
  @Get('api/admin/titanium-apps')
  findAll() {
    return this.apps.findAll();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin)
  @Post('api/admin/titanium-apps')
  create(@Body() dto: CreateTitaniumAppDto) {
    return this.apps.create(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin)
  @Patch('api/admin/titanium-apps/:id')
  update(@Param('id') id: string, @Body() dto: UpdateTitaniumAppDto) {
    return this.apps.update(id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin)
  @Delete('api/admin/titanium-apps/:id')
  remove(@Param('id') id: string) {
    return this.apps.remove(id);
  }
}
