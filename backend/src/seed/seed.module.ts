import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Category, CategorySchema } from '../categories/schemas/category.schema';
import { Skill, SkillSchema } from '../skills/schemas/skill.schema';
import {
  TitaniumApp,
  TitaniumAppSchema,
} from '../titanium-apps/schemas/titanium-app.schema';
import {
  HomepageConfig,
  HomepageConfigSchema,
} from '../homepage/schemas/homepage-config.schema';
import { UsersModule } from '../users/users.module';
import { SeedService } from './seed.service';

@Module({
  imports: [
    UsersModule,
    MongooseModule.forFeature([
      { name: Category.name, schema: CategorySchema },
      { name: Skill.name, schema: SkillSchema },
      { name: TitaniumApp.name, schema: TitaniumAppSchema },
      { name: HomepageConfig.name, schema: HomepageConfigSchema },
    ]),
  ],
  providers: [SeedService],
})
export class SeedModule {}
