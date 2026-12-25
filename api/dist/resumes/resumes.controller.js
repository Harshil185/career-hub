var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Body, Controller, Delete, Get, Param, Patch, Post, UploadedFile, UseGuards, UseInterceptors, } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { ResumesService } from './resumes.service.js';
let ResumesController = class ResumesController {
    resumesService;
    constructor(resumesService) {
        this.resumesService = resumesService;
    }
    upload(user, title, file) {
        return this.resumesService.upload(user.id, title, file);
    }
    listMine(user) {
        return this.resumesService.listMine(user.id);
    }
    setActive(user, id) {
        return this.resumesService.setActive(user.id, id);
    }
    remove(user, id) {
        return this.resumesService.remove(user.id, id);
    }
};
__decorate([
    Post(),
    ApiConsumes('multipart/form-data'),
    ApiBody({
        schema: {
            type: 'object',
            required: ['file'],
            properties: {
                title: { type: 'string', example: 'Node.js Backend Resume' },
                file: { type: 'string', format: 'binary' },
            },
        },
    }),
    UseInterceptors(FileInterceptor('file')),
    __param(0, CurrentUser()),
    __param(1, Body('title')),
    __param(2, UploadedFile()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", void 0)
], ResumesController.prototype, "upload", null);
__decorate([
    Get(),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ResumesController.prototype, "listMine", null);
__decorate([
    Patch(':id/activate'),
    __param(0, CurrentUser()),
    __param(1, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], ResumesController.prototype, "setActive", null);
__decorate([
    Delete(':id'),
    __param(0, CurrentUser()),
    __param(1, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], ResumesController.prototype, "remove", null);
ResumesController = __decorate([
    ApiTags('Resumes'),
    ApiBearerAuth(),
    UseGuards(JwtAuthGuard),
    Controller('resumes'),
    __metadata("design:paramtypes", [ResumesService])
], ResumesController);
export { ResumesController };
//# sourceMappingURL=resumes.controller.js.map