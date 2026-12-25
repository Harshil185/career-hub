import type { Response } from 'express';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { ProfileService } from './profile.service.js';
export declare class ProfileController {
    private profileService;
    constructor(profileService: ProfileService);
    getMine(user: {
        id: string;
    }): import("@prisma/client").Prisma.Prisma__UserClient<{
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
    updateMine(user: {
        id: string;
    }, dto: UpdateProfileDto): Promise<{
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
    getPublic(username: string): Promise<{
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
    downloadPublicResume(username: string, res: Response): Promise<void>;
}
