import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { JwtSignOptions } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { UploadService } from '../common/upload/upload.service';
import { RegisterDto } from './dto/register.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { JwtPayload } from './strategies/jwt.strategy';

type RegisterFiles = {
  sertifikat_file?: Express.Multer.File[];
  kepala_file_ktp?: Express.Multer.File[];
};

export interface SafeUser {
  user_id: string;
  email: string;
  role: string;
  login_type: string;
  nik_lembaga: string | null;
  created_at: Date;
  first_name: string | null;
  last_name: string | null;
  no_telp: string | null;
  address: string | null;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  user: SafeUser;
}

/** Max number of verification email resends allowed per hour */
const MAX_VERIFICATION_SENDS_PER_HOUR = 3;

/** Duration (ms) for rate-limit window — 1 hour */
const VERIFICATION_RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;

/** Verification token validity — 24 hours (ms) */
const VERIFICATION_TOKEN_EXPIRY_MS = 24 * 60 * 60 * 1000;

/** Password reset token validity — 30 minutes (ms) */
const PASSWORD_RESET_TOKEN_EXPIRY_MS = 30 * 60 * 1000;
const PASSWORD_RESET_NIK_GENERIC_MESSAGE =
  'Jika NIK terdaftar, email reset akan dikirim.';
const PASSWORD_RESET_LINK_EXPIRED_MESSAGE =
  'Link kadaluarsa. Silakan minta reset ulang.';

const EXPIRED_NIK_MESSAGE =
  'NIK lembaga sudah kadaluarsa. Silakan datang ke Kantor Dinas Kebudayaan untuk melakukan perpanjangan.';

@Injectable()
export class AuthService {
  private readonly SALT_ROUNDS = 12;

  private hashResetToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  private isResetTokenHashMatch(token: string, storedHash: string): boolean {
    const tokenHash = this.hashResetToken(token);
    const tokenHashBuffer = Buffer.from(tokenHash, 'hex');
    const storedHashBuffer = Buffer.from(storedHash, 'hex');

    return (
      tokenHashBuffer.length === storedHashBuffer.length &&
      crypto.timingSafeEqual(tokenHashBuffer, storedHashBuffer)
    );
  }

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly mailService: MailService,
    private readonly uploadService: UploadService,
  ) {}

  // ─── Private Helpers ───────────────────────────────────────────────────────

  private generateTokens(payload: JwtPayload): {
    access_token: string;
    refresh_token: string;
  } {
    const access_token = this.jwtService.sign(payload, {
      secret: this.configService.getOrThrow<string>('JWT_SECRET'),
      expiresIn: (this.configService.get<string>('JWT_EXPIRES_IN') ??
        '15m') as JwtSignOptions['expiresIn'],
    });

    const refresh_token = this.jwtService.sign(payload, {
      secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
      expiresIn: (this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') ??
        '7d') as JwtSignOptions['expiresIn'],
    });

    return { access_token, refresh_token };
  }

  private toSafeUser(user: {
    user_id: string;
    email: string;
    role: string;
    login_type: string;
    nik_lembaga?: string | null;
    created_at: Date;
    first_name?: string | null;
    last_name?: string | null;
    no_telp?: string | null;
    address?: string | null;
  }): SafeUser {
    return {
      user_id: user.user_id,
      email: user.email,
      role: user.role,
      login_type: user.login_type,
      nik_lembaga: user.nik_lembaga ?? null,
      created_at: user.created_at,
      first_name: user.first_name ?? null,
      last_name: user.last_name ?? null,
      no_telp: user.no_telp ?? null,
      address: user.address ?? null,
    };
  }

  private normalizeNikLembaga(nikLembaga: string): string {
    return nikLembaga.trim();
  }

  private parseDateOrThrow(value: string): Date {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      throw new BadRequestException('Format tanggal tidak valid');
    }
    return parsed;
  }

  /**
   * Generate a random hex token for email verification.
   */
  private generateVerificationToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Generate a verification token, save it to user, and send verification email.
   */
  private async sendVerificationAndSaveToken(
    userId: string,
    email: string,
  ): Promise<void> {
    const token = this.generateVerificationToken();
    const expires = new Date(Date.now() + VERIFICATION_TOKEN_EXPIRY_MS);

    await this.prisma.users.update({
      where: { user_id: userId },
      data: {
        email_verification_token: token,
        email_verification_expires: expires,
        last_verification_sent_at: new Date(),
        verification_send_count: { increment: 1 },
      },
    });

    await this.mailService.sendVerificationEmail(email, token);
  }

  // ─── Validate ──────────────────────────────────────────────────────────────

  private isLembagaNikExpired(user: {
    role?: string | null;
    lembaga_budaya?: {
      masa_berlaku_sampai?: Date | null;
      sertifikat_nik?: { tanggal_berlaku_sampai?: Date | null } | null;
    } | null;
  }): boolean {
    if (user.role !== 'LEMBAGA') return false;
    const expiryDate =
      user.lembaga_budaya?.masa_berlaku_sampai ??
      user.lembaga_budaya?.sertifikat_nik?.tanggal_berlaku_sampai;
    if (!expiryDate) return true;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiryDay = new Date(expiryDate);
    expiryDay.setHours(0, 0, 0, 0);

    return expiryDay < today;
  }

  private assertLembagaNikActive(user: {
    role?: string | null;
    lembaga_budaya?: {
      masa_berlaku_sampai?: Date | null;
      sertifikat_nik?: { tanggal_berlaku_sampai?: Date | null } | null;
    } | null;
  }): void {
    if (this.isLembagaNikExpired(user)) {
      throw new ForbiddenException(EXPIRED_NIK_MESSAGE);
    }
  }

  async validateUserByNik(
    nikLembaga: string,
    password: string,
  ): Promise<SafeUser | null> {
    const normalizedNik = this.normalizeNikLembaga(nikLembaga);
    const user = await this.prisma.users.findFirst({
      where: {
        nik_lembaga: normalizedNik,
        login_type: 'NIK_LEMBAGA',
      },
      include: {
        lembaga_budaya: {
          select: {
            masa_berlaku_sampai: true,
            sertifikat_nik: {
              select: { tanggal_berlaku_sampai: true },
            },
          },
        },
      },
    });

    if (!user || !user.password_hash) {
      return null;
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return null;
    }

    this.assertLembagaNikActive(user);

    // Block login jika email belum diverifikasi
    if (!user.is_email_verified) {
      throw new ForbiddenException(
        'Email belum diverifikasi. Silakan cek email Anda dan klik link verifikasi untuk mengaktifkan akun.',
      );
    }

    return this.toSafeUser(user);
  }

  async validateUserByEmail(
    email: string,
    password: string,
  ): Promise<SafeUser | null> {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.prisma.users.findUnique({
      where: { email: normalizedEmail },
      include: {
        lembaga_budaya: {
          select: {
            masa_berlaku_sampai: true,
            sertifikat_nik: {
              select: { tanggal_berlaku_sampai: true },
            },
          },
        },
      },
    });

    if (!user || !user.password_hash) {
      return null;
    }

    // Policy: email-based login is for internal/admin accounts only. Lembaga accounts (login_type=NIK_LEMBAGA)
    // must authenticate via NIK, even if they have an email stored.
    if (user.login_type === 'NIK_LEMBAGA') {
      throw new ForbiddenException(
        'Akun lembaga harus login menggunakan NIK lembaga.',
      );
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return null;
    }

    this.assertLembagaNikActive(user);

    if (user.role === 'LEMBAGA' && !user.is_email_verified) {
      throw new ForbiddenException(
        'Email belum diverifikasi. Silakan cek email Anda dan klik link verifikasi untuk mengaktifkan akun.',
      );
    }

    return this.toSafeUser(user);
  }

  // ─── Register ──────────────────────────────────────────────────────────────

  async register(
    dto: RegisterDto,
    files: RegisterFiles,
  ): Promise<{ message: string }> {
    if (dto.password !== dto.confirm_password) {
      throw new BadRequestException(
        'Password dan konfirmasi password tidak cocok',
      );
    }

    const sertifikatFile = files.sertifikat_file?.[0];
    const kepalaKtpFile = files.kepala_file_ktp?.[0];

    if (!sertifikatFile) {
      throw new BadRequestException('File sertifikat lembaga wajib diunggah');
    }
    if (!kepalaKtpFile) {
      throw new BadRequestException('File KTP kepala lembaga wajib diunggah');
    }

    const nikLembaga = dto.nik_lembaga.trim();
    const nikKtp = dto.kepala_nik_ktp.trim();
    const email = dto.email.trim().toLowerCase();

    const [
      existingUserByEmail,
      existingUserByNik,
      existingLembaga,
      existingKtp,
    ] = await Promise.all([
      this.prisma.users.findUnique({ where: { email } }),
      this.prisma.users.findFirst({ where: { nik_lembaga: nikLembaga } }),
      this.prisma.lembaga_budaya.findFirst({
        where: { nik_lembaga: nikLembaga },
      }),
      this.prisma.kepala_lembaga.findFirst({ where: { nik_ktp: nikKtp } }),
    ]);

    if (existingUserByEmail) {
      throw new ConflictException('Email sudah terdaftar');
    }
    if (existingUserByNik || existingLembaga) {
      throw new ConflictException('NIK lembaga sudah terdaftar');
    }
    if (existingKtp) {
      throw new ConflictException('NIK KTP kepala lembaga sudah terdaftar');
    }

    const masaBerlakuSampai = dto.masa_berlaku_sampai
      ? this.parseDateOrThrow(dto.masa_berlaku_sampai)
      : null;

    const password_hash = await bcrypt.hash(dto.password, this.SALT_ROUNDS);
    const sertifikatPath =
      this.uploadService.buildFilePathFromMulter(sertifikatFile);
    const kepalaKtpPath =
      this.uploadService.buildFilePathFromMulter(kepalaKtpFile);

    const user = await this.prisma.$transaction(async (tx) => {
      const createdUser = await tx.users.create({
        data: {
          email,
          password_hash,
          role: 'LEMBAGA',
          login_type: 'NIK_LEMBAGA',
          nik_lembaga: nikLembaga,
          no_telp: dto.no_hp.trim(),
          address: dto.alamat.trim(),
          is_email_verified: false,
        },
      });

      const createdLembaga = await tx.lembaga_budaya.create({
        data: {
          user_id: createdUser.user_id,
          nik_lembaga: dto.nik_lembaga,
          nama_lembaga: dto.nama_lembaga,
          jenis_kesenian: dto.jenis_kesenian,
          alamat: dto.alamat,
          provinsi: dto.provinsi,
          kabupaten_kota: dto.kabupaten_kota,
          kecamatan: dto.kecamatan,
          kelurahan_desa: dto.kelurahan_desa,
          kode_pos: dto.kode_pos,
          no_hp: dto.no_hp,
          email: dto.email,
          nomor_rekening: dto.nomor_rekening?.trim(),
          nama_bank: dto.nama_bank?.trim(),
          nama_pemegang_rekening: dto.nama_pemegang_rekening?.trim(),
          masa_berlaku_sampai: masaBerlakuSampai ?? undefined,
          sertifikat_file: sertifikatPath,
          status_verifikasi: 'PENDING',
        },
      });

      await tx.kepala_lembaga.create({
        data: {
          lembaga_id: createdLembaga.lembaga_id,
          nik_ktp: nikKtp,
          nama_depan: dto.kepala_nama_depan.trim(),
          nama_belakang: dto.kepala_nama_belakang.trim(),
          file_ktp: kepalaKtpPath,
          status_verifikasi: 'PENDING',
        },
      });

      return createdUser;
    });

    // Send verification email (outside transaction to avoid rollback on email failure)
    await this.sendVerificationAndSaveToken(user.user_id, user.email);

    return {
      message:
        'Registrasi berhasil. Silakan cek email terdaftar untuk memulai aktivasi akun.',
    };
  }

  // ─── Login ─────────────────────────────────────────────────────────────────

  login(user: SafeUser): AuthTokens {
    const payload: JwtPayload = {
      sub: user.user_id,
      email: user.email,
      role: user.role,
    };

    const tokens = this.generateTokens(payload);
    return { ...tokens, user };
  }

  async loginWithNik(
    nikLembaga: string,
    password: string,
  ): Promise<AuthTokens> {
    const user = await this.validateUserByNik(nikLembaga, password);
    if (!user) {
      throw new UnauthorizedException('NIK lembaga atau password salah');
    }

    return this.login(user);
  }

  async loginByCredential(payload: {
    nik_lembaga?: string;
    email?: string;
    password: string;
  }): Promise<AuthTokens> {
    const nik = payload.nik_lembaga?.trim();
    const email = payload.email?.trim();

    if (!nik && !email) {
      throw new BadRequestException('Kirim nik_lembaga atau email untuk login');
    }

    if (nik) {
      return this.loginWithNik(nik, payload.password);
    }

    const user = await this.validateUserByEmail(email ?? '', payload.password);
    if (!user) {
      throw new UnauthorizedException('Email atau password salah');
    }

    return this.login(user);
  }

  // ─── Email Verification ────────────────────────────────────────────────────

  async verifyEmail(token: string): Promise<{ message: string }> {
    const user = await this.prisma.users.findFirst({
      where: { email_verification_token: token },
    });

    if (!user) {
      throw new BadRequestException(
        'Token verifikasi tidak valid atau sudah digunakan.',
      );
    }

    if (user.is_email_verified) {
      return { message: 'Email sudah diverifikasi sebelumnya.' };
    }

    if (
      user.email_verification_expires &&
      user.email_verification_expires < new Date()
    ) {
      throw new BadRequestException(
        'Token verifikasi sudah expired. Silakan kirim ulang email verifikasi.',
      );
    }

    await this.prisma.users.update({
      where: { user_id: user.user_id },
      data: {
        is_email_verified: true,
        email_verification_token: null,
        email_verification_expires: null,
        verification_send_count: 0,
      },
    });

    return { message: 'Email berhasil diverifikasi. Silakan login.' };
  }

  async resendVerificationEmail(email: string): Promise<{ message: string }> {
    const normalizedEmail = email.trim().toLowerCase();

    const user = await this.prisma.users.findUnique({
      where: { email: normalizedEmail },
    });

    // Always return generic message for security (don't reveal if email exists)
    if (!user) {
      return {
        message: 'Jika email terdaftar, email verifikasi akan dikirim ulang.',
      };
    }

    if (user.is_email_verified) {
      throw new BadRequestException('Email sudah diverifikasi.');
    }

    // Rate limiting: check if within the window
    const now = new Date();
    const lastSent = user.last_verification_sent_at;
    const sendCount = user.verification_send_count;

    if (lastSent) {
      const timeSinceLastSent = now.getTime() - lastSent.getTime();

      // If still within the rate limit window, check count
      if (timeSinceLastSent < VERIFICATION_RATE_LIMIT_WINDOW_MS) {
        if (sendCount >= MAX_VERIFICATION_SENDS_PER_HOUR) {
          throw new BadRequestException(
            `Batas pengiriman email verifikasi tercapai (maksimal ${MAX_VERIFICATION_SENDS_PER_HOUR}x per jam). Silakan coba lagi nanti.`,
          );
        }
      } else {
        // Window has expired, reset counter
        await this.prisma.users.update({
          where: { user_id: user.user_id },
          data: { verification_send_count: 0 },
        });
      }
    }

    await this.sendVerificationAndSaveToken(user.user_id, user.email);

    return {
      message: 'Jika email terdaftar, email verifikasi akan dikirim ulang.',
    };
  }

  async resendVerificationEmailByToken(
    token: string,
  ): Promise<{ message: string }> {
    const user = await this.prisma.users.findFirst({
      where: { email_verification_token: token.trim() },
    });

    if (!user) {
      throw new BadRequestException(
        'Token verifikasi tidak valid atau sudah digunakan.',
      );
    }

    if (user.is_email_verified) {
      return { message: 'Email sudah diverifikasi sebelumnya.' };
    }

    await this.resendVerificationEmail(user.email);

    return {
      message: 'Email verifikasi baru sudah dikirim. Silakan cek email Anda.',
    };
  }

  // ─── Password Recovery ─────────────────────────────────────────────────────

  async forgotPasswordByEmail(email: string): Promise<{ message: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.prisma.users.findUnique({
      where: { email: normalizedEmail },
    });

    // Always return generic message for security
    if (!user) {
      return {
        message: 'Jika email terdaftar, link reset password akan dikirim.',
      };
    }

    const resetPayload = {
      sub: user.user_id,
      email: user.email,
      type: 'password_reset',
    };

    const reset_token = this.jwtService.sign(resetPayload, {
      secret: this.configService.getOrThrow<string>('JWT_SECRET'),
      expiresIn: '30m',
    });

    await this.prisma.users.update({
      where: { user_id: user.user_id },
      data: {
        password_reset_token_hash: this.hashResetToken(reset_token),
        password_reset_expires: new Date(
          Date.now() + PASSWORD_RESET_TOKEN_EXPIRY_MS,
        ),
      },
    });

    await this.mailService.sendResetPasswordEmail(user.email, reset_token);

    return {
      message: 'Jika email terdaftar, link reset password akan dikirim.',
    };
  }

  async forgotPasswordByNikAndEmail(
    nikLembaga: string,
    email?: string,
  ): Promise<{ message: string; email_required?: boolean }> {
    const normalizedNik = nikLembaga.trim();
    const normalizedEmail = email?.trim().toLowerCase();

    const user = await this.prisma.users.findFirst({
      where: { nik_lembaga: normalizedNik },
    });

    if (!user) {
      return { message: PASSWORD_RESET_NIK_GENERIC_MESSAGE };
    }

    if (!normalizedEmail) {
      await this.sendPasswordResetEmail(user);
      return { message: PASSWORD_RESET_NIK_GENERIC_MESSAGE };
    }

    if (user.email.toLowerCase() !== normalizedEmail) {
      throw new BadRequestException(
        'email yang anda masukan tidak sama dengan akun anda',
      );
    }

    await this.sendPasswordResetEmail(user);

    return { message: 'Link reset password sudah dikirim ke email Anda.' };
  }

  private async sendPasswordResetEmail(user: {
    user_id: string;
    email: string;
  }) {
    const resetPayload = {
      sub: user.user_id,
      email: user.email,
      type: 'password_reset',
    };

    const reset_token = this.jwtService.sign(resetPayload, {
      secret: this.configService.getOrThrow<string>('JWT_SECRET'),
      expiresIn: '30m',
    });

    await this.prisma.users.update({
      where: { user_id: user.user_id },
      data: {
        password_reset_token_hash: this.hashResetToken(reset_token),
        password_reset_expires: new Date(
          Date.now() + PASSWORD_RESET_TOKEN_EXPIRY_MS,
        ),
      },
    });

    await this.mailService.sendResetPasswordEmail(user.email, reset_token);
  }

  async resetPassword(
    token: string,
    newPassword: string,
    confirmPassword: string,
  ): Promise<{ message: string }> {
    // Validate confirm password match
    if (newPassword !== confirmPassword) {
      throw new BadRequestException('Konfirmasi password tidak cocok.');
    }

    let payload: { sub: string; type: string };

    try {
      payload = this.jwtService.verify<{ sub: string; type: string }>(token, {
        secret: this.configService.getOrThrow<string>('JWT_SECRET'),
      });
    } catch {
      throw new UnauthorizedException(PASSWORD_RESET_LINK_EXPIRED_MESSAGE);
    }

    if (payload.type !== 'password_reset') {
      throw new UnauthorizedException('Token tidak valid');
    }

    const user = await this.prisma.users.findUnique({
      where: { user_id: payload.sub },
    });

    if (!user) {
      throw new UnauthorizedException('User tidak ditemukan');
    }

    if (
      !user.password_reset_token_hash ||
      !user.password_reset_expires ||
      user.password_reset_expires.getTime() < Date.now() ||
      !this.isResetTokenHashMatch(token, user.password_reset_token_hash)
    ) {
      throw new UnauthorizedException(PASSWORD_RESET_LINK_EXPIRED_MESSAGE);
    }

    // Validate new password is different from old password
    if (user.password_hash) {
      const isSamePassword = await bcrypt.compare(
        newPassword,
        user.password_hash,
      );
      if (isSamePassword) {
        throw new BadRequestException(
          'Password baru harus berbeda dari password sebelumnya.',
        );
      }
    }

    const password_hash = await bcrypt.hash(newPassword, this.SALT_ROUNDS);

    await this.prisma.users.update({
      where: { user_id: payload.sub },
      data: {
        password_hash,
        password_reset_token_hash: null,
        password_reset_expires: null,
      },
    });

    return { message: 'Password berhasil direset.' };
  }

  // ─── Refresh Token ─────────────────────────────────────────────────────────

  async refreshTokens(refreshToken: string): Promise<{ access_token: string }> {
    let payload: JwtPayload;

    try {
      payload = this.jwtService.verify<JwtPayload>(refreshToken, {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException(
        'Refresh token tidak valid atau sudah expired',
      );
    }

    const user = await this.prisma.users.findUnique({
      where: { user_id: payload.sub },
    });

    if (!user) {
      throw new UnauthorizedException('User tidak ditemukan');
    }

    if (user.role === 'LEMBAGA' && !user.is_email_verified) {
      throw new ForbiddenException(
        'Email belum diverifikasi. Silakan cek email Anda dan klik link verifikasi untuk mengaktifkan akun.',
      );
    }

    const newPayload: JwtPayload = {
      sub: user.user_id,
      email: user.email,
      role: user.role,
    };

    const access_token = this.jwtService.sign(newPayload, {
      secret: this.configService.getOrThrow<string>('JWT_SECRET'),
      expiresIn: (this.configService.get<string>('JWT_EXPIRES_IN') ??
        '15m') as JwtSignOptions['expiresIn'],
    });

    return { access_token };
  }

  // ─── Profile ───────────────────────────────────────────────────────────────

  async updateProfile(
    userId: string,
    dto: UpdateProfileDto,
  ): Promise<SafeUser> {
    const currentUser = await this.prisma.users.findUnique({
      where: { user_id: userId },
    });

    if (!currentUser) {
      throw new UnauthorizedException('User tidak ditemukan');
    }

    const normalizedEmail = dto.email?.trim().toLowerCase();
    const emailChanged =
      normalizedEmail !== undefined && normalizedEmail !== currentUser.email;

    if (dto.email !== undefined) {
      if (currentUser.role === 'LEMBAGA') {
        throw new ForbiddenException(
          'Akun lembaga tidak diizinkan mengubah email profil.',
        );
      }

      const existing = await this.prisma.users.findUnique({
        where: { email: normalizedEmail },
      });

      if (existing && existing.user_id !== userId) {
        throw new ConflictException('Email sudah terdaftar');
      }
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const nextUser = await tx.users.update({
        where: { user_id: userId },
        data: {
          ...(dto.first_name !== undefined && {
            first_name: dto.first_name.trim(),
          }),
          ...(dto.last_name !== undefined && {
            last_name: dto.last_name.trim(),
          }),
          ...(normalizedEmail !== undefined && {
            email: normalizedEmail,
          }),
          ...(emailChanged &&
            currentUser.role === 'LEMBAGA' && {
              is_email_verified: false,
              email_verification_token: null,
              email_verification_expires: null,
              verification_send_count: 0,
            }),
          ...(dto.no_telp !== undefined && {
            no_telp: dto.no_telp.trim(),
          }),
          ...(dto.address !== undefined && {
            address: dto.address.trim(),
          }),
        },
      });

      if (emailChanged && currentUser.role === 'LEMBAGA') {
        await tx.lembaga_budaya.updateMany({
          where: { user_id: userId },
          data: { email: normalizedEmail },
        });
      }

      return nextUser;
    });

    if (emailChanged && currentUser.role === 'LEMBAGA' && normalizedEmail) {
      await this.sendVerificationAndSaveToken(userId, normalizedEmail);
    }

    return this.toSafeUser(updated);
  }

  async changePassword(
    userId: string,
    dto: ChangePasswordDto,
  ): Promise<{ message: string }> {
    if (dto.password !== dto.confirm_password) {
      throw new BadRequestException(
        'Password baru dan konfirmasi password tidak cocok.',
      );
    }

    const user = await this.prisma.users.findUnique({
      where: { user_id: userId },
    });

    if (!user || !user.password_hash) {
      throw new UnauthorizedException('User tidak ditemukan');
    }

    const isCurrentPasswordValid = await bcrypt.compare(
      dto.current_password,
      user.password_hash,
    );

    if (!isCurrentPasswordValid) {
      throw new UnauthorizedException('Password lama tidak sesuai.');
    }

    const isSamePassword = await bcrypt.compare(
      dto.password,
      user.password_hash,
    );

    if (isSamePassword) {
      throw new BadRequestException(
        'Password baru harus berbeda dari password sebelumnya.',
      );
    }

    const password_hash = await bcrypt.hash(dto.password, this.SALT_ROUNDS);

    await this.prisma.users.update({
      where: { user_id: userId },
      data: { password_hash },
    });

    return { message: 'Password berhasil diperbarui.' };
  }
}
