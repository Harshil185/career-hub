import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
export declare class ProfileService {
    private prisma;
    constructor(prisma: PrismaService);
    getMine(userId: string): import("@prisma/client").Prisma.Prisma__UserClient<{
        email: string;
        fullName: string;
        username: string;
        id: string;
        headline: string | null;
        bio: string | null;
        role: import("@prisma/client").$Enums.Role;
        resumes: {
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
        }[];
        socialLinks: {
            id: string;
            createdAt: Date;
            userId: string;
            platform: import("@prisma/client").$Enums.LinkPlatform;
            label: string | null;
            url: string;
        }[];
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    updateMine(userId: string, dto: UpdateProfileDto): Promise<{
        email: string;
        fullName: string;
        username: string;
        id: string;
        headline: string | null;
        bio: string | null;
        role: import("@prisma/client").$Enums.Role;
        resumes: {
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
        }[];
        socialLinks: {
            id: string;
            createdAt: Date;
            userId: string;
            platform: import("@prisma/client").$Enums.LinkPlatform;
            label: string | null;
            url: string;
        }[];
    } | null>;
    getPublicProfile(username: string): Promise<{
        username: string;
        fullName: string;
        headline: string | null;
        bio: string | null;
        activeResume: {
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
        };
        socialLinks: {
            id: string;
            createdAt: Date;
            userId: string;
            platform: import("@prisma/client").$Enums.LinkPlatform;
            label: string | null;
            url: string;
        }[];
    }>;
    trackAndGetResumeUrl(username: string): Promise<string>;
}
