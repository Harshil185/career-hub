import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';

@Injectable()
export class ProfileService {
  constructor(private prisma: PrismaService) {}

  getMine(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        fullName: true,
        headline: true,
        bio: true,
        role: true,
        resumes: { orderBy: { createdAt: 'desc' } },
        socialLinks: { orderBy: { createdAt: 'asc' } },
      },
    });
  }

  async updateMine(userId: string, dto: UpdateProfileDto) {
    const { socialLinks, ...profileFields } = dto;

    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({ where: { id: userId }, data: profileFields });

      if (socialLinks) {
        await tx.socialLink.deleteMany({ where: { userId } });
        if (socialLinks.length > 0) {
          await tx.socialLink.createMany({
            data: socialLinks.map((link) => ({ ...link, userId })),
          });
        }
      }
    });

    return this.getMine(userId);
  }

  async getPublicProfile(username: string) {
    const user = await this.prisma.user.findUnique({
      where: { username: username.toLowerCase() },
      select: {
        username: true,
        fullName: true,
        headline: true,
        bio: true,
        isActive: true,
        resumes: { where: { isActive: true }, take: 1 },
        socialLinks: { orderBy: { createdAt: 'asc' } },
      },
    });

    if (!user || !user.isActive || user.resumes.length === 0) {
      throw new NotFoundException('Public profile not found or incomplete');
    }

    return {
      username: user.username,
      fullName: user.fullName,
      headline: user.headline,
      bio: user.bio,
      activeResume: user.resumes[0],
      socialLinks: user.socialLinks,
    };
  }

  async trackAndGetResumeUrl(username: string) {
    const user = await this.prisma.user.findUnique({
      where: { username: username.toLowerCase() },
      select: {
        isActive: true,
        resumes: { where: { isActive: true }, take: 1 },
      },
    });

    if (!user || !user.isActive || user.resumes.length === 0) {
      throw new NotFoundException('Active resume not found');
    }

    const resume = user.resumes[0];
    await this.prisma.resume.update({
      where: { id: resume.id },
      data: { downloadCount: { increment: 1 } },
    });

    return resume.fileUrl;
  }
}