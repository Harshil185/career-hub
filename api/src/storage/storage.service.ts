import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';
import { mkdir, unlink, writeFile } from 'fs/promises';
import { join } from 'path';

@Injectable()
export class StorageService {
  private s3: S3Client | null = null;
  private bucket: string | undefined;
  private publicBaseUrl: string | undefined;

  constructor(private config: ConfigService) {
    this.bucket = this.config.get<string>('S3_BUCKET');
    this.publicBaseUrl = this.config.get<string>('S3_PUBLIC_URL');
    const endpoint = this.config.get<string>('S3_ENDPOINT');
    const accessKeyId = this.config.get<string>('S3_ACCESS_KEY_ID');
    const secretAccessKey = this.config.get<string>('S3_SECRET_ACCESS_KEY');

    if (this.bucket && endpoint && accessKeyId && secretAccessKey) {
      this.s3 = new S3Client({
        region: this.config.get<string>('S3_REGION') || 'auto',
        endpoint,
        forcePathStyle: true, // Supabase S3
        credentials: { accessKeyId, secretAccessKey },
      });
    }
  }

  async uploadPdf(userId: string, file: { buffer: Buffer }) {
    const fileKey = `resumes/${userId}/${randomUUID()}.pdf`;

    if (this.s3 && this.bucket && this.publicBaseUrl) {
      await this.s3.send(
        new PutObjectCommand({
          Bucket: this.bucket,
          Key: fileKey,
          Body: file.buffer,
          ContentType: 'application/pdf',
        }),
      );
      return {
        fileKey,
        fileUrl: `${this.publicBaseUrl.replace(/\/$/, '')}/${fileKey}`,
      };
    }

    // Local dev fallback (api/uploads/resumes/...)
    const fullPath = join(process.cwd(), 'uploads', fileKey);
    await mkdir(join(process.cwd(), 'uploads', 'resumes', userId), { recursive: true });
    await writeFile(fullPath, file.buffer);

    const port = this.config.get<string>('PORT') || '3000';
    return {
      fileKey,
      fileUrl: `http://localhost:${port}/uploads/${fileKey}`,
    };
  }

  async deleteFile(fileKey: string) {
    if (this.s3 && this.bucket) {
      await this.s3.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: fileKey }));
      return;
    }
    await unlink(join(process.cwd(), 'uploads', fileKey)).catch(() => undefined);
  }
}