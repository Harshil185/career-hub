import { ConflictException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  const prisma = {
    user: {
      findFirst: vi.fn(),
      create: vi.fn(),
    },
  };
  const jwtService = { signAsync: vi.fn() };
  const service = new AuthService(prisma as never, jwtService as never);

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('checkUsernameAvailability', () => {
    it('rejects invalid usernames without querying the database', async () => {
      await expect(service.checkUsernameAvailability('ab')).resolves.toEqual({ available: false });
      expect(prisma.user.findFirst).not.toHaveBeenCalled();
    });

    it('checks a normalized username and reports whether it is taken', async () => {
      prisma.user.findFirst.mockResolvedValue({ id: 'existing-user' });

      await expect(service.checkUsernameAvailability(' Harshil ')).resolves.toEqual({
        available: false,
      });
      expect(prisma.user.findFirst).toHaveBeenCalledWith({
        where: { username: { equals: 'harshil', mode: 'insensitive' } },
        select: { id: true },
      });
    });
  });

  describe('register', () => {
    it('rejects an already registered username before creating an account', async () => {
      prisma.user.findFirst.mockResolvedValue({ email: 'other@example.com', username: 'taken' });

      await expect(
        service.register({
          fullName: 'Test User',
          username: 'taken',
          email: 'new@example.com',
          password: 'StrongPass123',
        }),
      ).rejects.toThrow(new ConflictException('Username already taken'));
      expect(prisma.user.create).not.toHaveBeenCalled();
    });

    it('maps a concurrent username uniqueness conflict to a registration conflict', async () => {
      prisma.user.findFirst.mockResolvedValue(null);
      prisma.user.create.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
          code: 'P2002',
          clientVersion: '6.19.3',
          meta: { target: ['username'] },
        }),
      );

      await expect(
        service.register({
          fullName: 'Test User',
          username: 'taken',
          email: 'new@example.com',
          password: 'StrongPass123',
        }),
      ).rejects.toThrow(new ConflictException('Username already taken'));
    });
  });
});
