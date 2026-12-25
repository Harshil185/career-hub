import { Body, Controller, Get, Param, Patch, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { ProfileService } from './profile.service.js';

@ApiTags('Profile & Public')
@Controller()
export class ProfileController {
  constructor(private profileService: ProfileService) {}

  @Get('profile/me')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  getMine(@CurrentUser() user: { id: string }) {
    return this.profileService.getMine(user.id);
  }

  @Patch('profile/me')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  updateMine(@CurrentUser() user: { id: string }, @Body() dto: UpdateProfileDto) {
    return this.profileService.updateMine(user.id, dto);
  }

  @Get('public/:username')
  getPublic(@Param('username') username: string) {
    return this.profileService.getPublicProfile(username);
  }

  @Get('public/:username/resume')
  async downloadPublicResume(@Param('username') username: string, @Res() res: Response) {
    const url = await this.profileService.trackAndGetResumeUrl(username);
    return res.redirect(url);
  }
}