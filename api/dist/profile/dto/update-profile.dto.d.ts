import { LinkPlatform } from '@prisma/client';
export declare class SocialLinkItemDto {
    platform: LinkPlatform;
    label?: string;
    url: string;
}
export declare class UpdateProfileDto {
    fullName?: string;
    headline?: string;
    bio?: string;
    socialLinks?: SocialLinkItemDto[];
}
