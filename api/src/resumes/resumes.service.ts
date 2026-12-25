import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { StorageService } from '../storage/storage.service.js';

@Injectable()
export class ResumesService {
  constructor(
    private prisma: PrismaService,
    private storage: StorageService,
  ) {}

  async upload(userId: string, title: string, file: any) {
    if (!file) throw new BadRequestException('PDF file is required');
    if (file.mimetype !== 'application/pdf') {
      throw new BadRequestException('Only PDF files are allowed');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new BadRequestException('File size must be under 5 MB');
    }

    const { fileKey, fileUrl } = await this.storage.uploadPdf(userId, file);

    // Make the newly uploaded resume active and deactivate previous active ones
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

  listMine(userId: string) {
    return this.prisma.resume.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async setActive(userId: string, resumeId: string) {
    const resume = await this.prisma.resume.findFirst({ where: { id: resumeId, userId } });
    if (!resume) throw new NotFoundException('Resume not found');

    return this.prisma.$transaction(async (tx) => {
      await tx.resume.updateMany({ where: { userId }, data: { isActive: false } });
      return tx.resume.update({ where: { id: resumeId }, data: { isActive: true } });
    });
  }

  async remove(userId: string, resumeId: string) {
    const resumes = await this.prisma.resume.findMany({ where: { userId } });
    if (resumes.length <= 1) {
      throw new BadRequestException(
        'At least one resume is required. Upload a new resume before deleting your last one.',
      );
    }

    const target = resumes.find((r) => r.id === resumeId);
    if (!target) throw new NotFoundException('Resume not found');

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
}