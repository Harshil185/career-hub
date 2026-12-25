import { ConfigService } from '@nestjs/config';
export declare class StorageService {
    private config;
    private s3;
    private bucket;
    private publicBaseUrl;
    constructor(config: ConfigService);
    uploadPdf(userId: string, file: {
        buffer: Buffer;
    }): Promise<{
        fileKey: string;
        fileUrl: string;
    }>;
    deleteFile(fileKey: string): Promise<void>;
}
