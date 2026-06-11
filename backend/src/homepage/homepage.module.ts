import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  HomepageConfig,
  HomepageConfigSchema,
} from './schemas/homepage-config.schema';
import { Skill, SkillSchema } from '../skills/schemas/skill.schema';
import {
  TitaniumApp,
  TitaniumAppSchema,
} from '../titanium-apps/schemas/titanium-app.schema';
import { HomepageService } from './homepage.service';
import { HomepageController } from './homepage.controller';
import { CategoriesModule } from '../categories/categories.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: HomepageConfig.name, schema: HomepageConfigSchema },
      { name: Skill.name, schema: SkillSchema },
      { name: TitaniumApp.name, schema: TitaniumAppSchema },
    ]),
    CategoriesModule,
  ],
  controllers: [HomepageController],
  providers: [HomepageService],
  exports: [HomepageService],
})
export class HomepageModule {}
