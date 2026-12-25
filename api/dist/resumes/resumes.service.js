var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { StorageService } from '../storage/storage.service.js';
let ResumesService = class ResumesService {
    prisma;
    storage;
    constructor(prisma, storage) {
        this.prisma = prisma;
        this.storage = storage;
    }
    async upload(userId, title, file) {
        if (!file)
            throw new BadRequestException('PDF file is required');
        if (file.mimetype !== 'application/pdf') {
            throw new BadRequestException('Only PDF files are allowed');
        }
        if (file.size > 5 * 1024 * 1024) {
            throw new BadRequestException('File size must be under 5 MB');
        }
        const { fileKey, fileUrl } = await this.storage.uploadPdf(userId, file);
        return this.prisma.$transaction(async (tx) => {
            await tx.resume.updateMany({
                where: { userId, isActive: true },
                data: { isActive: false },
            });
            return tx.resume.create({
                data: {
                    userId,
                    title: title?.trim() || file.originalname.replace(/\.pdf$/i, ''),
                    fileName: file.originalname,
                    fileUrl,
                    fileKey,
                    fileSize: file.size,
                    isActive: true,
                },
            });
        });
    }
    listMine(userId) {
        return this.prisma.resume.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
    }
    async setActive(userId, resumeId) {
        const resume = await this.prisma.resume.findFirst({ where: { id: resumeId, userId } });
        if (!resume)
            throw new NotFoundException('Resume not found');
        return this.prisma.$transaction(async (tx) => {
            await tx.resume.updateMany({ where: { userId }, data: { isActive: false } });
            return tx.resume.update({ where: { id: resumeId }, data: { isActive: true } });
        });
    }
    async remove(userId, resumeId) {
        const resumes = await this.prisma.resume.findMany({ where: { userId } });
        if (resumes.length <= 1) {
            throw new BadRequestException('At least one resume is required. Upload a new resume before deleting your last one.');
        }
        const target = resumes.find((r) => r.id === resumeId);
        if (!target)
            throw new NotFoundException('Resume not found');
        await this.prisma.resume.delete({ where: { id: resumeId } });
        await this.storage.deleteFile(target.fileKey);
        if (target.isActive) {
            const next = resumes.find((r) => r.id !== resumeId);
            if (next) {
                await this.prisma.resume.update({ where: { id: next.id }, data: { isActive: true } });
            }
        }
        return { deleted: true };
    }
};
ResumesService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService,
        StorageService])
], ResumesService);
export { ResumesService };
//# sourceMappingURL=resumes.service.js.map