import { ResumesService } from './resumes.service.js';
export declare class ResumesController {
    private resumesService;
    constructor(resumesService: ResumesService);
    upload(user: {
        id: string;
    }, title: string, file: Parameters<ResumesService['upload']>[2]): Promise<{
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
    listMine(user: {
        id: string;
    }): import("@prisma/client").Prisma.PrismaPromise<{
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
    setActive(user: {
        id: string;
    }, id: string): Promise<{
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
    remove(user: {
        id: string;
    }, id: string): Promise<{
        deleted: boolean;
    }>;
}
