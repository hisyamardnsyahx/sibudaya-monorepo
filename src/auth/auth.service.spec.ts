import { ForbiddenException } from '@nestjs/common';
import { AuthService } from './auth.service';

describe('AuthService profile updates', () => {
  type MockAuthPrisma = {
    users: {
      findUnique: jest.Mock;
      update: jest.Mock;
    };
    lembaga_budaya: {
      updateMany: jest.Mock;
    };
    $transaction: jest.Mock;
  };

  function createService() {
    const user = {
      user_id: 'user-1',
      email: 'old@example.com',
      role: 'LEMBAGA',
      login_type: 'NIK_LEMBAGA',
      nik_lembaga: 'NIK-1',
      created_at: new Date('2026-01-01T00:00:00.000Z'),
      first_name: 'Old',
      last_name: 'User',
      no_telp: '081',
      address: 'Old address',
      is_email_verified: true,
    };
    const prisma: MockAuthPrisma = {
      users: {
        findUnique: jest
          .fn()
          .mockResolvedValueOnce(user)
          .mockResolvedValueOnce(null),
        update: jest.fn().mockResolvedValue({
          ...user,
          email: 'new@example.com',
          is_email_verified: false,
        }),
      },
      lembaga_budaya: {
        updateMany: jest.fn(),
      },
      $transaction: jest.fn(
        (callback: (transaction: MockAuthPrisma) => unknown) =>
          Promise.resolve(callback(prisma)),
      ),
    };
    const jwtService = {};
    const configService = {};
    const mailService = {
      sendVerificationEmail: jest.fn(),
    };
    const uploadService = {};

    return {
      service: new AuthService(
        prisma as never,
        jwtService as never,
        configService as never,
        mailService as never,
        uploadService as never,
      ),
      prisma,
      mailService,
    };
  }

  it('marks lembaga email unverified and sends verification when email changes', async () => {
    const { service, prisma, mailService } = createService();

    await service.updateProfile('user-1', { email: 'new@example.com' });

    expect(prisma.users.update).toHaveBeenCalledWith({
      where: { user_id: 'user-1' },
      data: {
        email: 'new@example.com',
        is_email_verified: false,
        email_verification_token: null,
        email_verification_expires: null,
        verification_send_count: 0,
      },
    });
    expect(prisma.lembaga_budaya.updateMany).toHaveBeenCalledWith({
      where: { user_id: 'user-1' },
      data: { email: 'new@example.com' },
    });
    expect(mailService.sendVerificationEmail).toHaveBeenCalledWith(
      'new@example.com',
      expect.any(String),
    );
  });

  it('rejects refresh token for unverified lembaga users', async () => {
    const user = {
      user_id: 'user-1',
      email: 'new@example.com',
      role: 'LEMBAGA',
      login_type: 'NIK_LEMBAGA',
      nik_lembaga: 'NIK-1',
      created_at: new Date('2026-01-01T00:00:00.000Z'),
      is_email_verified: false,
    };
    const prisma = {
      users: {
        findUnique: jest.fn().mockResolvedValue(user),
      },
    };
    const jwtService = {
      verify: jest.fn().mockReturnValue({
        sub: 'user-1',
        email: 'new@example.com',
        role: 'LEMBAGA',
      }),
      sign: jest.fn(),
    };
    const configService = {
      getOrThrow: jest.fn().mockReturnValue('secret'),
      get: jest.fn().mockReturnValue('15m'),
    };

    const service = new AuthService(
      prisma as never,
      jwtService as never,
      configService as never,
      { sendVerificationEmail: jest.fn() } as never,
      {} as never,
    );

    await expect(service.refreshTokens('refresh-token')).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(jwtService.sign).not.toHaveBeenCalled();
  });
});
