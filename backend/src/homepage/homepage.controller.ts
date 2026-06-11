import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { HomepageService } from './homepage.service';
import { UpdateHomepageDto } from './dto/homepage.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums';

@ApiTags('homepage')
@Controller()
export class HomepageController {
  constructor(private readonly homepage: HomepageService) {}

  @Get('api/marketplace/homepage')
  publicHomepage() {
    return this.homepage.getPublicHomepage();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Viewer)
  @Get('api/admin/homepage')
  getConfig() {
    return this.homepage.getConfig();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin)
  @Patch('api/admin/homepage')
  updateConfig(@Body() dto: UpdateHomepageDto) {
    return this.homepage.updateConfig(dto);
  }
}
