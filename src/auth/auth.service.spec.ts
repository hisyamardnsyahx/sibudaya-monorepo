import {
  BadRequestException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import * as crypto from 'crypto';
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

describe('AuthService changePassword', () => {
  type PasswordUpdateArgs = {
    where: { user_id: string };
    data: { password_hash: string };
  };

  function createService(
    userOverride: Partial<{ password_hash: string | null }> = {},
  ) {
    const user = {
      user_id: 'user-1',
      email: 'user@example.com',
      role: 'LEMBAGA',
      login_type: 'NIK_LEMBAGA',
      nik_lembaga: 'NIK-1',
      created_at: new Date('2026-01-01T00:00:00.000Z'),
      password_hash:
        '$2b$12$JvIQB7MW4Q6PsNSKAdrP/e9mIhD4j5PPGDE8uuWA/Ig3KpV342j3.',
      ...userOverride,
    };
    const updateMock = jest.fn<Promise<typeof user>, [PasswordUpdateArgs]>();
    updateMock.mockResolvedValue(user);
    const prisma = {
      users: {
        findUnique: jest.fn().mockResolvedValue(user),
        update: updateMock,
      },
    };

    const service = new AuthService(
      prisma as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
    );

    return { service, prisma };
  }

  it('updates password when current password is valid', async () => {
    const { service, prisma } = createService();

    await expect(
      service.changePassword('user-1', {
        current_password: 'old-password',
        password: 'new-password',
        confirm_password: 'new-password',
      }),
    ).resolves.toEqual({ message: 'Password berhasil diperbarui.' });

    expect(prisma.users.update).toHaveBeenCalledTimes(1);
    const [updateArg] = prisma.users.update.mock.calls[0];
    expect(updateArg.where).toEqual({ user_id: 'user-1' });
    expect(typeof updateArg.data.password_hash).toBe('string');
  });

  it('rejects incorrect current password', async () => {
    const { service, prisma } = createService();

    await expect(
      service.changePassword('user-1', {
        current_password: 'wrong-password',
        password: 'new-password',
        confirm_password: 'new-password',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);

    expect(prisma.users.update).not.toHaveBeenCalled();
  });

  it('rejects matching new password and confirmation mismatch', async () => {
    const { service, prisma } = createService();

    await expect(
      service.changePassword('user-1', {
        current_password: 'old-password',
        password: 'new-password',
        confirm_password: 'different-password',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prisma.users.update).not.toHaveBeenCalled();
  });
});

describe('AuthService NIK validity on login', () => {
  const activePasswordHash =
    '$2b$12$JvIQB7MW4Q6PsNSKAdrP/e9mIhD4j5PPGDE8uuWA/Ig3KpV342j3.';

  function createService(
    masaBerlakuSampai: Date | null,
    tanggalBerlakuSertifikat: Date | null = null,
  ) {
    const user = {
      user_id: 'user-1',
      email: 'lembaga@example.com',
      role: 'LEMBAGA',
      login_type: 'NIK_LEMBAGA',
      nik_lembaga: 'NIK-1',
      created_at: new Date('2026-01-01T00:00:00.000Z'),
      first_name: null,
      last_name: null,
      no_telp: null,
      address: null,
      is_email_verified: true,
      password_hash: activePasswordHash,
      lembaga_budaya: {
        masa_berlaku_sampai: masaBerlakuSampai,
        sertifikat_nik: tanggalBerlakuSertifikat
          ? { tanggal_berlaku_sampai: tanggalBerlakuSertifikat }
          : null,
      },
    };
    const prisma = {
      users: {
        findFirst: jest.fn().mockResolvedValue(user),
        findUnique: jest.fn().mockResolvedValue(user),
      },
    };
    const service = new AuthService(
      prisma as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
    );

    return { service };
  }

  it('rejects NIK login when masa berlaku has expired with renewal message', async () => {
    const { service } = createService(new Date('2026-01-01T00:00:00.000Z'));

    await expect(
      service.validateUserByNik('NIK-1', 'old-password'),
    ).rejects.toMatchObject({
      message:
        'NIK lembaga sudah kadaluarsa. Silakan datang ke Kantor Dinas Kebudayaan untuk melakukan perpanjangan.',
    });
  });

  it('rejects NIK login when masa berlaku is missing with renewal message', async () => {
    const { service } = createService(null);

    await expect(
      service.validateUserByNik('NIK-1', 'old-password'),
    ).rejects.toMatchObject({
      message:
        'NIK lembaga sudah kadaluarsa. Silakan datang ke Kantor Dinas Kebudayaan untuk melakukan perpanjangan.',
    });
  });

  it('rejects lembaga email login when masa berlaku has expired with renewal message', async () => {
    const { service } = createService(new Date('2026-01-01T00:00:00.000Z'));

    await expect(
      service.validateUserByEmail('lembaga@example.com', 'old-password'),
    ).rejects.toMatchObject({
      message:
        'NIK lembaga sudah kadaluarsa. Silakan datang ke Kantor Dinas Kebudayaan untuk melakukan perpanjangan.',
    });
  });

  it('allows NIK login when masa berlaku is stored on sertifikat nik fallback', async () => {
    const { service } = createService(
      null,
      new Date('2099-12-31T00:00:00.000Z'),
    );

    await expect(
      service.validateUserByNik('NIK-1', 'old-password'),
    ).resolves.toMatchObject({
      user_id: 'user-1',
      role: 'LEMBAGA',
    });
  });
});

describe('AuthService forgotPasswordByNikAndEmail', () => {
  const user = {
    user_id: 'user-1',
    email: 'lembaga@example.com',
    role: 'LEMBAGA',
    login_type: 'NIK_LEMBAGA',
    nik_lembaga: 'NIK-1',
    created_at: new Date('2026-01-01T00:00:00.000Z'),
  };

  function createService(foundUser: typeof user | null = user) {
    const prisma = {
      users: {
        findFirst: jest.fn().mockResolvedValue(foundUser),
        update: jest.fn(),
      },
    };
    const jwtService = {
      sign: jest.fn().mockReturnValue('reset-token'),
    };
    const configService = {
      getOrThrow: jest.fn().mockReturnValue('secret'),
    };
    const mailService = {
      sendResetPasswordEmail: jest.fn(),
    };

    const service = new AuthService(
      prisma as never,
      jwtService as never,
      configService as never,
      mailService as never,
      {} as never,
    );

    return { service, prisma, jwtService, mailService };
  }

  it('returns generic message for unregistered NIK lembaga without sending email', async () => {
    const { service, mailService } = createService(null);

    await expect(
      service.forgotPasswordByNikAndEmail('NIK-UNKNOWN'),
    ).resolves.toEqual({
      message: 'Jika NIK terdaftar, email reset akan dikirim.',
    });
    expect(mailService.sendResetPasswordEmail).not.toHaveBeenCalled();
  });

  it('sends reset password email for registered NIK lembaga without exposing registration status', async () => {
    const { service, mailService, jwtService } = createService();

    await expect(service.forgotPasswordByNikAndEmail('NIK-1')).resolves.toEqual(
      {
        message: 'Jika NIK terdaftar, email reset akan dikirim.',
      },
    );
    expect(jwtService.sign).toHaveBeenCalledWith(
      { sub: 'user-1', email: 'lembaga@example.com', type: 'password_reset' },
      { secret: 'secret', expiresIn: '30m' },
    );
    expect(mailService.sendResetPasswordEmail).toHaveBeenCalledWith(
      'lembaga@example.com',
      'reset-token',
    );
  });

  it('rejects email that does not match the NIK account', async () => {
    const { service, mailService } = createService();

    await expect(
      service.forgotPasswordByNikAndEmail('NIK-1', 'salah@example.com'),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(mailService.sendResetPasswordEmail).not.toHaveBeenCalled();
  });

  it('sends reset password email when NIK and email match', async () => {
    const { service, mailService, jwtService } = createService();

    await expect(
      service.forgotPasswordByNikAndEmail('NIK-1', 'LEMBAGA@example.com'),
    ).resolves.toEqual({
      message: 'Link reset password sudah dikirim ke email Anda.',
    });
    expect(jwtService.sign).toHaveBeenCalledWith(
      { sub: 'user-1', email: 'lembaga@example.com', type: 'password_reset' },
      { secret: 'secret', expiresIn: '30m' },
    );
    expect(mailService.sendResetPasswordEmail).toHaveBeenCalledWith(
      'lembaga@example.com',
      'reset-token',
    );
  });
});

describe('AuthService resetPassword', () => {
  const token = 'valid-reset-token';
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const user = {
    user_id: 'user-1',
    email: 'lembaga@example.com',
    role: 'LEMBAGA',
    login_type: 'NIK_LEMBAGA',
    nik_lembaga: 'NIK-1',
    created_at: new Date('2026-01-01T00:00:00.000Z'),
    password_hash:
      '$2a$12$CPvJO24um7hJN7tETiAdkeF5hWmeQvz7JK2TsdsPrJsA4/Wwa13bO',
    password_reset_token_hash: tokenHash,
    password_reset_expires: new Date('2099-01-01T00:30:00.000Z'),
  };

  function createService(
    foundUser: typeof user | null = user,
    verifyImpl: () => { sub: string; type: string } = () => ({
      sub: 'user-1',
      type: 'password_reset',
    }),
  ) {
    const prisma = {
      users: {
        findUnique: jest
          .fn()
          .mockResolvedValueOnce(foundUser)
          .mockResolvedValueOnce(
            foundUser
              ? {
                  ...foundUser,
                  password_reset_token_hash: null,
                  password_reset_expires: null,
                }
              : null,
          ),
        update: jest.fn().mockResolvedValue({}),
      },
    };
    const jwtService = { verify: jest.fn(verifyImpl) };
    const configService = {
      getOrThrow: jest.fn().mockReturnValue('secret'),
    };

    const service = new AuthService(
      prisma as never,
      jwtService as never,
      configService as never,
      {} as never,
      {} as never,
    );

    return { service, prisma };
  }

  it('changes password and clears reset token so link cannot be reused', async () => {
    const { service, prisma } = createService();

    await expect(
      service.resetPassword(token, 'new-password-123', 'new-password-123'),
    ).resolves.toEqual({ message: 'Password berhasil direset.' });

    expect(prisma.users.update).toHaveBeenCalledWith({
      where: { user_id: 'user-1' },
      data: {
        password_hash: expect.any(String) as string,
        password_reset_token_hash: null,
        password_reset_expires: null,
      },
    });

    await expect(
      service.resetPassword(token, 'new-password-456', 'new-password-456'),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects expired reset JWT with user-friendly message', async () => {
    const { service } = createService(user, () => {
      throw new Error('jwt expired');
    });

    await expect(
      service.resetPassword(token, 'new-password-123', 'new-password-123'),
    ).rejects.toThrow('Link kadaluarsa. Silakan minta reset ulang.');
  });

  it('rejects mismatched reset password confirmation with exact message', async () => {
    const { service } = createService();

    await expect(
      service.resetPassword(token, 'new-password-123', 'different-password'),
    ).rejects.toThrow('Konfirmasi password tidak cocok.');
  });

  it('rejects reset link after 30 minute expiry window with user-friendly message', async () => {
    const { service } = createService({
      ...user,
      password_reset_expires: new Date('2000-01-01T00:00:00.000Z'),
    });

    await expect(
      service.resetPassword(token, 'new-password-123', 'new-password-123'),
    ).rejects.toThrow('Link kadaluarsa. Silakan minta reset ulang.');
  });
});

describe('AuthService resendVerificationEmailByToken', () => {
  function createService(
    user: { email: string; is_email_verified: boolean } | null,
  ) {
    const prisma = {
      users: {
        findFirst: jest.fn().mockResolvedValue(user),
        findUnique: jest.fn().mockResolvedValue(user),
        update: jest.fn(),
      },
    };
    const mailService = { sendVerificationEmail: jest.fn() };
    const service = new AuthService(
      prisma as never,
      {} as never,
      {} as never,
      mailService as never,
      {} as never,
    );

    return { service, mailService };
  }

  it('resends verification email from an old token when account is not verified', async () => {
    const { service, mailService } = createService({
      email: 'lembaga@example.com',
      is_email_verified: false,
    });

    await expect(
      service.resendVerificationEmailByToken('old-token'),
    ).resolves.toEqual({
      message: 'Email verifikasi baru sudah dikirim. Silakan cek email Anda.',
    });
    expect(mailService.sendVerificationEmail).toHaveBeenCalledWith(
      'lembaga@example.com',
      expect.any(String),
    );
  });
});
