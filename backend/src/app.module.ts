import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { CategoriesModule } from './categories/categories.module';
import { SkillsModule } from './skills/skills.module';
import { TitaniumAppsModule } from './titanium-apps/titanium-apps.module';
import { HomepageModule } from './homepage/homepage.module';
import { UploadsModule } from './uploads/uploads.module';
import { SeedModule } from './seed/seed.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    UsersModule,
    AuthModule,
    CategoriesModule,
    SkillsModule,
    TitaniumAppsModule,
    HomepageModule,
    UploadsModule,
    SeedModule,
  ],
})
export class AppModule {}
