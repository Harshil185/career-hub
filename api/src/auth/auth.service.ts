import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase().trim();
    const username = dto.username.toLowerCase().trim();

    const existing = await this.prisma.user.findFirst({
      where: {
        OR: [{ email }, { username: { equals: username, mode: 'insensitive' } }],
      },
    });

    if (existing) {
      throw new ConflictException(
        existing.email === email ? 'Email already registered' : 'Username already taken',
      );
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    let user;
    try {
      user = await this.prisma.user.create({
        data: {
          fullName: dto.fullName.trim(),
          username,
          email,
          passwordHash,
        },
        select: {
          id: true,
          email: true,
          username: true,
          fullName: true,
          role: true,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        const target = error.meta?.target;
        const usernameConflict = Array.isArray(target)
          ? target.some(
              (field) => typeof field === 'string' && field.toLowerCase().includes('username'),
            )
          : typeof target === 'string' && target.toLowerCase().includes('username');
        throw new ConflictException(
          usernameConflict ? 'Username already taken' : 'Email already registered',
        );
      }
      throw error;
    }

    const accessToken = await this.signToken(user.id, user.email, user.role);
    return {
      accessToken,
      user: { ...user, hasResume: false },
    };
  }

  async checkUsernameAvailability(value: string) {
    const username = value.toLowerCase().trim();
    const valid = /^[a-z0-9-]{3,30}$/.test(username);
    if (!valid) {
      return { available: false };
    }

    const existing = await this.prisma.user.findFirst({
      where: { username: { equals: username, mode: 'insensitive' } },
      select: { id: true },
    });

    return { available: !existing };
  }

  async login(dto: LoginDto) {
    const email = dto.email.toLowerCase().trim();
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { _count: { select: { resumes: true } } },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials or inactive account');
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const accessToken = await this.signToken(user.id, user.email, user.role);
    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        fullName: user.fullName,
        role: user.role,
        hasResume: user._count.resumes > 0,
      },
    };
  }

  private signToken(userId: string, email: string, role: string) {
    return this.jwtService.signAsync({ sub: userId, email, role });
  }
}