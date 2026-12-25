import type { Response } from 'express';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { ProfileService } from './profile.service.js';
export declare class ProfileController {
    private profileService;
    constructor(profileService: ProfileService);
    getMine(user: {
        id: string;
    }): import("@prisma/client").Prisma.Prisma__UserClient<{
        fullName: string;
        headline: string | null;
        bio: string | null;
        socialLinks: {
            platform: import("@prisma/client").$Enums.LinkPlatform;
            label: string | null;
            url: string;
            id: string;
            createdAt: Date;
            userId: string;
        }[];
        id: string;
        email: string;
        username: string;
        role: import("@prisma/client").$Enums.Role;
        resumes: {
            title: string;
            id: string;
            isActive: boolean;
            createdAt: Date;
            userId: string;
            fileName: string;
            fileUrl: string;
            fileKey: string;
            fileSize: number;
            downloadCount: number;
        }[];
    } | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    updateMine(user: {
        id: string;
    }, dto: UpdateProfileDto): Promise<{
        fullName: string;
        headline: string | null;
        bio: string | null;
        socialLinks: {
            platform: import("@prisma/client").$Enums.LinkPlatform;
            label: string | null;
            url: string;
            id: string;
            createdAt: Date;
            userId: string;
        }[];
        id: string;
        email: string;
        username: string;
        role: import("@prisma/client").$Enums.Role;
        resumes: {
            title: string;
            id: string;
            isActive: boolean;
            createdAt: Date;
            userId: string;
            fileName: string;
            fileUrl: string;
            fileKey: string;
            fileSize: number;
            downloadCount: number;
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
            userId: string;
            fileName: string;
            fileUrl: string;
            fileKey: string;
            fileSize: number;
            downloadCount: number;
        };
        socialLinks: {
            platform: import("@prisma/client").$Enums.LinkPlatform;
            label: string | null;
            url: string;
            id: string;
            createdAt: Date;
            userId: string;
        }[];
    }>;
    downloadPublicResume(username: string, res: Response): Promise<void>;
}
