import { PartialType } from '@nestjs/mapped-types';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { AppStatus } from '../../common/enums';

export class CreateTitaniumAppDto {
  @IsString() name: string;
  @IsOptional() @IsString() slug?: string;
  @IsOptional() @IsString() iconUrl?: string;
  @IsOptional() @IsString() shortDescription?: string;
  @IsOptional() @IsString() longDescription?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) featureTags?: string[];
  @IsOptional() @IsString() applicationUrl?: string;
  @IsOptional() @IsString() buttonLabel?: string;
  @IsOptional() @IsString() accentColor?: string;
  @IsOptional() @IsEnum(AppStatus) status?: AppStatus;
  @IsOptional() @IsBoolean() featureOnHomepage?: boolean;
  @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}

export class UpdateTitaniumAppDto extends PartialType(CreateTitaniumAppDto) {}
