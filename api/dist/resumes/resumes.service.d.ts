import { PrismaService } from '../prisma/prisma.service.js';
import { StorageService } from '../storage/storage.service.js';
export declare class ResumesService {
    private prisma;
    private storage;
    constructor(prisma: PrismaService, storage: StorageService);
    upload(userId: string, title: string, file: any): Promise<{
        title: string;
        id: string;
        isActive: boolean;
        createdAt: Date;
        fileKey: string;
        fileUrl: string;
        userId: string;
        fileName: string;
        fileSize: number;
        downloadCount: number;
    }>;
    listMine(userId: string): import("@prisma/client").Prisma.PrismaPromise<{
        title: string;
        id: string;
        isActive: boolean;
        createdAt: Date;
        fileKey: string;
        fileUrl: string;
        userId: string;
        fileName: string;
        fileSize: number;
        downloadCount: number;
    }[]>;
    setActive(userId: string, resumeId: string): Promise<{
        title: string;
        id: string;
        isActive: boolean;
        createdAt: Date;
        fileKey: string;
        fileUrl: string;
        userId: string;
        fileName: string;
        fileSize: number;
        downloadCount: number;
    }>;
    remove(userId: string, resumeId: string): Promise<{
        deleted: boolean;
    }>;
}
