import { ForbiddenException } from '@nestjs/common';
import { JwtStrategy } from './jwt.strategy';

describe('JwtStrategy', () => {
  it('rejects unverified lembaga users with an otherwise valid token', async () => {
    const prisma = {
      users: {
        findUnique: jest.fn().mockResolvedValue({
          user_id: 'user-1',
          email: 'new@example.com',
          role: 'LEMBAGA',
          login_type: 'NIK_LEMBAGA',
          nik_lembaga: 'NIK-1',
          created_at: new Date('2026-01-01T00:00:00.000Z'),
          first_name: null,
          last_name: null,
          no_telp: null,
          address: null,
          is_email_verified: false,
        }),
      },
    };
    const configService = {
      getOrThrow: jest.fn().mockReturnValue('jwt-secret'),
    };
    const strategy = new JwtStrategy(configService as never, prisma as never);

    await expect(
      strategy.validate({
        sub: 'user-1',
        email: 'new@example.com',
        role: 'LEMBAGA',
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});
