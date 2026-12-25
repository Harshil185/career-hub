import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { StorageService } from '../storage/storage.service.js';

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
    private storage: StorageService,
  ) {}

  async getStats() {
    const [totalUsers, activeUsers, totalResumes, downloadsAgg] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { isActive: true } }),
      this.prisma.resume.count(),
      this.prisma.resume.aggregate({ _sum: { downloadCount: true } }),
    ]);

    return {
      totalUsers,
      activeUsers,
      totalResumes,
      totalDownloads: downloadsAgg._sum.downloadCount ?? 0,
    };
  }

  async listUsers(search?: string, page = 1, limit = 20) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(50, Math.max(1, limit));
    const query = search?.trim();

    const where = query
      ? {
          OR: [
            { fullName: { contains: query, mode: 'insensitive' as const } },
            { username: { contains: query, mode: 'insensitive' as const } },
            { email: { contains: query, mode: 'insensitive' as const } },
          ],
        }
      : {};

    const [items, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip: (safePage - 1) * safeLimit,
        take: safeLimit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          fullName: true,
          username: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true,
          _count: { select: { resumes: true, socialLinks: true } },
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      items,
      total,
      page: safePage,
      totalPages: Math.ceil(total / safeLimit),
    };
  }

  async setUserStatus(adminId: string, userId: string, isActive: boolean) {
    if (adminId === userId) {
      throw new BadRequestException('You cannot change your own active status');
    }

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    return this.prisma.user.update({
      where: { id: userId },
      data: { isActive },
      select: { id: true, username: true, email: true, isActive: true },
    });
  }

  async deleteUser(adminId: string, userId: string) {
    if (adminId === userId) {
      throw new BadRequestException('You cannot delete your own admin account');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { resumes: { select: { fileKey: true } } },
    });
    if (!user) throw new NotFoundException('User not found');

    await this.prisma.user.delete({ where: { id: userId } });
    await Promise.all(user.resumes.map((r) => this.storage.deleteFile(r.fileKey)));

    return { deleted: true };
  }

  listResumes() {
    return this.prisma.resume.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: {
        user: { select: { id: true, username: true, fullName: true, email: true } },
      },
    });
  }

  async deleteResume(resumeId: string) {
    const resume = await this.prisma.resume.findUnique({ where: { id: resumeId } });
    if (!resume) throw new NotFoundException('Resume not found');

    await this.prisma.resume.delete({ where: { id: resumeId } });
    await this.storage.deleteFile(resume.fileKey);

    return { deleted: true };
  }
}