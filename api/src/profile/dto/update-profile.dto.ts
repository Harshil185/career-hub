import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { LinkPlatform } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsArray, IsEnum, IsOptional, IsString, IsUrl, MaxLength, ValidateNested } from 'class-validator';

export class SocialLinkItemDto {
  @ApiProperty({ enum: LinkPlatform, example: LinkPlatform.GITHUB })
  @IsEnum(LinkPlatform)
  platform: LinkPlatform;

  @ApiPropertyOptional({ example: 'GitHub' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  label?: string;

  @ApiProperty({ example: 'https://github.com/Harshil185' })
  @IsUrl({ require_protocol: true })
  url: string;
}

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'Harshil Dholakiya' })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  fullName?: string;

  @ApiPropertyOptional({ example: 'Node.js & NestJS Backend Developer' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  headline?: string;

  @ApiPropertyOptional({ example: 'Building scalable APIs and microservices.' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string;

  @ApiPropertyOptional({ type: [SocialLinkItemDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SocialLinkItemDto)
  socialLinks?: SocialLinkItemDto[];
}