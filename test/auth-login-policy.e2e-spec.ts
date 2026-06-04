import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcryptjs';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { GlobalHttpExceptionFilter } from '../src/common/filters/http-exception.filter';
import { MailService } from '../src/mail/mail.service';
import { PrismaService } from '../src/prisma/prisma.service';

type LoginSuccessResponse = {
  access_token: string;
  refresh_token: string;
  user: {
    email: string;
    role: string;
    login_type: string;
    nik_lembaga: string | null;
  };
};

type ErrorResponse = {
  success: false;
  statusCode: number;
  message: string | string[];
  path: string;
  timestamp: string;
};

type ForgotPasswordSuccessResponse = {
  message: string;
};

const bodyOf = <T>(response: unknown): T => {
  return (response as { body: T }).body;
};

describe('Auth login policy matrix (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  const lembagaFixture = {
    email: 'e2e.lembaga.login-policy@fasilitasi.go.id',
    nik: 'NIK-LBG-E2E-LOGIN-POLICY-0001',
    password: 'LembagaE2E@2026!',
  };

  const adminFixture = {
    email: 'e2e.admin.login-policy@fasilitasi.go.id',
    password: 'AdminE2E@2026!',
  };

  const mailServiceMock = {
    sendVerificationEmail: jest.fn<Promise<void>, [string, string]>(),
    sendResetPasswordEmail: jest.fn<Promise<void>, [string, string]>(),
  };

  const seedUsers = async (): Promise<void> => {
    await prisma.users.deleteMany({
      where: {
        OR: [
          { email: lembagaFixture.email },
          { email: adminFixture.email },
          { nik_lembaga: lembagaFixture.nik },
        ],
      },
    });

    const [lembagaHash, adminHash] = await Promise.all([
      bcrypt.hash(lembagaFixture.password, 12),
      bcrypt.hash(adminFixture.password, 12),
    ]);

    const lembagaUser = await prisma.users.create({
      data: {
        email: lembagaFixture.email,
        password_hash: lembagaHash,
        role: 'LEMBAGA',
        login_type: 'NIK_LEMBAGA',
        nik_lembaga: lembagaFixture.nik,
        is_email_verified: true,
      },
    });

    // Create linked lembaga_budaya with a future masa_berlaku_sampai so the
    // NIK expiry policy does not block login during tests.
    const futureExpiry = new Date();
    futureExpiry.setFullYear(futureExpiry.getFullYear() + 5);

    await prisma.lembaga_budaya.create({
      data: {
        user_id: lembagaUser.user_id,
        nik_lembaga: lembagaFixture.nik,
        nama_lembaga: 'Lembaga E2E Test Login Policy',
        jenis_kesenian: 'Tari',
        alamat: 'Jl. Test No. 1',
        no_hp: '081234567890',
        email: lembagaFixture.email,
        masa_berlaku_sampai: futureExpiry,
      },
    });

    await prisma.users.create({
      data: {
        email: adminFixture.email,
        password_hash: adminHash,
        role: 'ADMIN',
        login_type: 'EMAIL',
        is_email_verified: true,
      },
    });
  };

  beforeAll(async () => {
    mailServiceMock.sendVerificationEmail.mockResolvedValue(undefined);
    mailServiceMock.sendResetPasswordEmail.mockResolvedValue(undefined);

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(MailService)
      .useValue(mailServiceMock)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: false,
        transform: true,
      }),
    );
    app.useGlobalFilters(new GlobalHttpExceptionFilter());
    app.setGlobalPrefix('api/v1');

    await app.init();

    prisma = app.get(PrismaService);
    await seedUsers();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  afterAll(async () => {
    if (prisma) {
      await prisma.users.deleteMany({
        where: {
          OR: [
            { email: lembagaFixture.email },
            { email: adminFixture.email },
            { nik_lembaga: lembagaFixture.nik },
          ],
        },
      });
    }

    await app.close();
  });

  it('allows lembaga login via nik_lembaga', async () => {
    const responseUnknown: unknown = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        nik_lembaga: lembagaFixture.nik,
        password: lembagaFixture.password,
      })
      .expect(200);

    const body = bodyOf<LoginSuccessResponse>(responseUnknown);

    expect(typeof body.access_token).toBe('string');
    expect(body.access_token.length).toBeGreaterThan(0);
    expect(typeof body.refresh_token).toBe('string');
    expect(body.refresh_token.length).toBeGreaterThan(0);
    expect(body.user.email).toBe(lembagaFixture.email);
    expect(body.user.role).toBe('LEMBAGA');
    expect(body.user.login_type).toBe('NIK_LEMBAGA');
    expect(body.user.nik_lembaga).toBe(lembagaFixture.nik);
  });

  it('blocks lembaga login via email with Forbidden response', async () => {
    const responseUnknown: unknown = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        email: lembagaFixture.email,
        password: lembagaFixture.password,
      })
      .expect(403);

    const body = bodyOf<ErrorResponse>(responseUnknown);

    expect(body.success).toBe(false);
    expect(body.statusCode).toBe(403);
    expect(body.message).toBe(
      'Akun lembaga harus login menggunakan NIK lembaga.',
    );
    expect(body.path).toBe('/api/v1/auth/login');
    expect(typeof body.timestamp).toBe('string');
    expect(body.timestamp.length).toBeGreaterThan(0);
  });

  it('allows admin login via email', async () => {
    const responseUnknown: unknown = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        email: adminFixture.email,
        password: adminFixture.password,
      })
      .expect(200);

    const body = bodyOf<LoginSuccessResponse>(responseUnknown);

    expect(typeof body.access_token).toBe('string');
    expect(body.access_token.length).toBeGreaterThan(0);
    expect(typeof body.refresh_token).toBe('string');
    expect(body.refresh_token.length).toBeGreaterThan(0);
    expect(body.user.email).toBe(adminFixture.email);
    expect(body.user.role).toBe('ADMIN');
    expect(body.user.login_type).toBe('EMAIL');

    expect(body.user.nik_lembaga).toBeNull();
  });

  it('accepts forgot-password with email only and sends reset link', async () => {
    const responseUnknown: unknown = await request(app.getHttpServer())
      .post('/api/v1/auth/forgot-password')
      .send({
        email: adminFixture.email,
      })
      .expect(200);

    const body = bodyOf<ForgotPasswordSuccessResponse>(responseUnknown);

    expect(body).toEqual({
      message: 'Jika email terdaftar, link reset password akan dikirim.',
    });
    expect(mailServiceMock.sendResetPasswordEmail).toHaveBeenCalledTimes(1);
    expect(mailServiceMock.sendResetPasswordEmail).toHaveBeenCalledWith(
      adminFixture.email,
      expect.any(String),
    );
  });

  it('rejects forgot-password with missing email with 400', async () => {
    const responseUnknown: unknown = await request(app.getHttpServer())
      .post('/api/v1/auth/forgot-password')
      .send({})
      .expect(400);

    const body = bodyOf<ErrorResponse>(responseUnknown);

    expect(body.success).toBe(false);
    expect(body.statusCode).toBe(400);
    expect(body.path).toBe('/api/v1/auth/forgot-password');
  });
});
