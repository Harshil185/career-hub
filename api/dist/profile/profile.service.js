var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
let ProfileService = class ProfileService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    getMine(userId) {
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
    async updateMine(userId, dto) {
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
    async getPublicProfile(username) {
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
    async trackAndGetResumeUrl(username) {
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
};
ProfileService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], ProfileService);
export { ProfileService };
//# sourceMappingURL=profile.service.js.map