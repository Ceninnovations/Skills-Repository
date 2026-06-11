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
import { PickType } from '../../common/enums';

class HomepageSectionDto {
  @IsString() key: string;
  @IsString() title: string;
  @IsBoolean() enabled: boolean;
  @IsInt() @Min(0) sortOrder: number;
}

class SidebarConfigDto {
  @IsOptional() @IsBoolean() recentlyAddedEnabled?: boolean;
  @IsOptional() @IsBoolean() featuredThisWeekEnabled?: boolean;
  @IsOptional() @IsBoolean() chadsPicksEnabled?: boolean;
  @IsOptional() @IsInt() @Min(1) recentlyAddedLimit?: number;
}

class PickRefDto {
  @IsEnum(PickType) type: PickType;
  @IsMongoId() id: string;
}

export class UpdateHomepageDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HomepageSectionDto)
  sections?: HomepageSectionDto[];

  @IsOptional() @IsArray() @IsMongoId({ each: true }) chadsSkillIds?: string[];
  @IsOptional() @IsArray() @IsMongoId({ each: true }) featuredThisWeekSkillIds?: string[];
  @IsOptional() @IsArray() @IsMongoId({ each: true }) featuredTitaniumAppIds?: string[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PickRefDto)
  chadsPicks?: PickRefDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => SidebarConfigDto)
  rightSidebar?: SidebarConfigDto;
}
