import { Module } from '@nestjs/common';
import { StorageService } from '../storage/storage.service.js';
import { ResumesController } from './resumes.controller.js';
import { ResumesService } from './resumes.service.js';

@Module({
  controllers: [ResumesController],
  providers: [ResumesService, StorageService],
  exports: [StorageService],
})
export class ResumesModule {}