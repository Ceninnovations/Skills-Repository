import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TitaniumApp, TitaniumAppSchema } from './schemas/titanium-app.schema';
import { TitaniumAppsService } from './titanium-apps.service';
import { TitaniumAppsController } from './titanium-apps.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: TitaniumApp.name, schema: TitaniumAppSchema },
    ]),
  ],
  controllers: [TitaniumAppsController],
  providers: [TitaniumAppsService],
  exports: [TitaniumAppsService],
})
export class TitaniumAppsModule {}
