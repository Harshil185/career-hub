import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { ResumesService } from './resumes.service.js';

@ApiTags('Resumes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('resumes')
export class ResumesController {
  constructor(private resumesService: ResumesService) {}

  @Post()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        title: { type: 'string', example: 'Node.js Backend Resume' },
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  upload(
    @CurrentUser() user: { id: string },
    @Body('title') title: string,
    @UploadedFile() file: Parameters<ResumesService['upload']>[2],
  ) {
    return this.resumesService.upload(user.id, title, file);
  }

  @Get()
  listMine(@CurrentUser() user: { id: string }) {
    return this.resumesService.listMine(user.id);
  }

  @Patch(':id/activate')
  setActive(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.resumesService.setActive(user.id, id);
  }

  @Delete(':id')
  remove(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.resumesService.remove(user.id, id);
  }
}