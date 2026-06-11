import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsMongoId,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { SkillStatus } from '../../common/enums';

class RequirementsDto {
  @IsOptional() @IsArray() @IsString({ each: true }) apiKeys?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) accounts?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) environmentVariables?: string[];
  @IsOptional() @IsString() setupInstructions?: string;
  @IsOptional() @IsString() compatibilityNotes?: string;
  @IsOptional() @IsString() minPlatformVersion?: string;
}

class BadgesDto {
  @IsOptional() @IsBoolean() chadRecommended?: boolean;
  @IsOptional() @IsBoolean() premium?: boolean;
  @IsOptional() @IsBoolean() official?: boolean;
  @IsOptional() @IsBoolean() isNew?: boolean;
}

class SeoDto {
  @IsOptional() @IsString() metaTitle?: string;
  @IsOptional() @IsString() metaDescription?: string;
  @IsOptional() @IsString() ogImageUrl?: string;
}

export class CreateSkillDto {
  @IsString() name: string;
  @IsOptional() @IsString() slug?: string;
  @IsMongoId() categoryId: string;

  @IsOptional() @IsString() shortDescription?: string;
  @IsOptional() @IsString() longDescription?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) tags?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) useCases?: string[];

  @IsOptional() @IsString() iconUrl?: string;
  @IsOptional() @IsString() cardImageUrl?: string;
  @IsOptional() @IsString() badgeColor?: string;

  @IsOptional() @IsString() zipFileUrl?: string;
  @IsOptional() @IsString() externalUrl?: string;
  @IsOptional() @IsString() documentationUrl?: string;
  @IsOptional() @IsString() version?: string;
  @IsOptional() @IsString() releaseNotes?: string;

  @IsOptional() @ValidateNested() @Type(() => RequirementsDto) requirements?: RequirementsDto;
  @IsOptional() @ValidateNested() @Type(() => BadgesDto) badges?: BadgesDto;
  @IsOptional() @ValidateNested() @Type(() => SeoDto) seo?: SeoDto;

  @IsOptional() @IsEnum(SkillStatus) status?: SkillStatus;
  @IsOptional() @IsInt() @Min(0) sortOrder?: number;
  @IsOptional() @IsArray() @IsMongoId({ each: true }) relatedSkillIds?: string[];
}

export class UpdateSkillDto extends PartialType(CreateSkillDto) {}

export class QuerySkillsDto {
  @IsOptional() @IsString() q?: string;
  @IsOptional() @IsString() category?: string; // slug
  @IsOptional() @IsString() sort?: string; // newest | oldest | az | manual
  @IsOptional() @IsBoolean() chadRecommended?: boolean;
  @IsOptional() @IsBoolean() premium?: boolean;
  @IsOptional() @IsBoolean() official?: boolean;
  @IsOptional() @IsEnum(SkillStatus) status?: SkillStatus;
  @IsOptional() @IsInt() @Min(1) page?: number;
  @IsOptional() @IsInt() @Min(1) limit?: number;
}
