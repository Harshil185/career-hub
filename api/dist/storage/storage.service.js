var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';
import { mkdir, unlink, writeFile } from 'fs/promises';
import { join } from 'path';
let StorageService = class StorageService {
    config;
    s3 = null;
    bucket;
    publicBaseUrl;
    constructor(config) {
        this.config = config;
        this.bucket = this.config.get('S3_BUCKET');
        this.publicBaseUrl = this.config.get('S3_PUBLIC_URL');
        const endpoint = this.config.get('S3_ENDPOINT');
        const accessKeyId = this.config.get('S3_ACCESS_KEY_ID');
        const secretAccessKey = this.config.get('S3_SECRET_ACCESS_KEY');
        if (this.bucket && endpoint && accessKeyId && secretAccessKey) {
            this.s3 = new S3Client({
                region: 'auto',
                endpoint,
                credentials: { accessKeyId, secretAccessKey },
            });
        }
    }
    async uploadPdf(userId, file) {
        const fileKey = `resumes/${userId}/${randomUUID()}.pdf`;
        if (this.s3 && this.bucket && this.publicBaseUrl) {
            await this.s3.send(new PutObjectCommand({
                Bucket: this.bucket,
                Key: fileKey,
                Body: file.buffer,
                ContentType: 'application/pdf',
            }));
            return {
                fileKey,
                fileUrl: `${this.publicBaseUrl.replace(/\/$/, '')}/${fileKey}`,
            };
        }
        const fullPath = join(process.cwd(), 'uploads', fileKey);
        await mkdir(join(process.cwd(), 'uploads', 'resumes', userId), { recursive: true });
        await writeFile(fullPath, file.buffer);
        const port = this.config.get('PORT') || '3000';
        return {
            fileKey,
            fileUrl: `http://localhost:${port}/uploads/${fileKey}`,
        };
    }
    async deleteFile(fileKey) {
        if (this.s3 && this.bucket) {
            await this.s3.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: fileKey }));
            return;
        }
        await unlink(join(process.cwd(), 'uploads', fileKey)).catch(() => undefined);
    }
};
StorageService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ConfigService])
], StorageService);
export { StorageService };
//# sourceMappingURL=storage.service.js.map