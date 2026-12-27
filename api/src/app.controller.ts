import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PrismaService } from './prisma/prisma.service.js';

@ApiTags('System')
@Controller()
export class AppController {
  constructor(private prisma: PrismaService) {}

  @Get()
  getRoot() {
    return {
      service: 'CareerHub API',
      status: 'running',
      version: '1.0.0',
      docs: 'https://career-hub-06f9.onrender.com/docs',
      health: 'https://career-hub-06f9.onrender.com/health',
      frontend: 'https://career-hub-hd18.vercel.app',
    };
  }

  @Get('health')
  async getHealth() {
    await this.prisma.$queryRaw`SELECT 1`;
    return {
      status: 'ok',
      database: 'connected',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }
}