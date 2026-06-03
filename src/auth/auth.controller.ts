import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Req,
  Res,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import type { SafeUser } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { Role, Roles } from './decorators/roles.decorator';
import { CurrentUser } from './decorators/current-user.decorator';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import {
  ForgotPasswordDto,
  ForgotPasswordNikDto,
} from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { ResendVerificationDto } from './dto/resend-verification.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { createDiskStorage } from '../common/upload/multer-storage.util';
import {
  imageAndPdfFilter,
  MAX_FILE_SIZE,
} from '../common/upload/file-filter.util';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  private setAuthCookies(
    res: Response,
    tokens: { access_token: string; refresh_token?: string },
  ): void {
    const isProduction = process.env.NODE_ENV === 'production';

    res.cookie('access_token', tokens.access_token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProduction,
      path: '/',
      maxAge: 15 * 60 * 1000,
    });

    if (tokens.refresh_token) {
      res.cookie('refresh_token', tokens.refresh_token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: isProduction,
        path: '/',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
    }
  }

  private clearAuthCookies(res: Response): void {
    res.clearCookie('access_token', { path: '/' });
    res.clearCookie('refresh_token', { path: '/' });
  }

  private readCookie(req: { headers?: { cookie?: string } }, name: string) {
    const rawCookie = req.headers?.cookie;
    if (!rawCookie) return null;

    const token = rawCookie
      .split(';')
      .map((item) => item.trim())
      .find((item) => item.startsWith(`${name}=`))
      ?.split('=')[1];

    return token ? decodeURIComponent(token) : null;
  }

  // ─── Register ──────────────────────────────────────────────────────────────

  @ApiOperation({
    summary: 'Register lembaga baru (kirim email verifikasi, tidak auto-login)',
  })
  @ApiResponse({
    status: 201,
    description:
      'Berhasil register. Email verifikasi dikirim ke alamat email terdaftar.',
  })
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'sertifikat_file', maxCount: 1 },
        { name: 'kepala_file_ktp', maxCount: 1 },
      ],
      {
        storage: createDiskStorage('uploads/sertifikat'),
        fileFilter: imageAndPdfFilter,
        limits: { fileSize: MAX_FILE_SIZE },
      },
    ),
  )
  async register(
    @Body() dto: RegisterDto,
    @UploadedFiles()
    files: {
      sertifikat_file?: Express.Multer.File[];
      kepala_file_ktp?: Express.Multer.File[];
    },
  ) {
    return this.authService.register(dto, files);
  }

  // ─── Email Verification ────────────────────────────────────────────────────

  @ApiOperation({ summary: 'Verifikasi email menggunakan token dari email' })
  @ApiResponse({ status: 200, description: 'Email berhasil diverifikasi' })
  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  verifyEmail(@Body() dto: VerifyEmailDto) {
    return this.authService.verifyEmail(dto.token);
  }

  @ApiOperation({
    summary: 'Kirim ulang email verifikasi (dibatasi maksimal 3x per jam)',
  })
  @ApiResponse({
    status: 200,
    description: 'Email verifikasi dikirim ulang jika email terdaftar',
  })
  @Post('resend-verification')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  resendVerification(@Body() dto: ResendVerificationDto) {
    return this.authService.resendVerificationEmail(dto.email);
  }

  @ApiOperation({
    summary: 'Kirim ulang email verifikasi dari token lama/expired',
  })
  @ApiResponse({ status: 200, description: 'Email verifikasi dikirim ulang' })
  @Post('resend-verification-token')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  resendVerificationByToken(@Body() dto: VerifyEmailDto) {
    return this.authService.resendVerificationEmailByToken(dto.token);
  }

  // ─── Login ─────────────────────────────────────────────────────────────────

  @ApiOperation({
    summary: 'Login dengan NIK lembaga atau email dan password',
  })
  @ApiBody({ type: LoginDto })
  @ApiResponse({
    status: 200,
    description: 'Berhasil login, mengembalikan access_token & refresh_token',
  })
  @ApiResponse({
    status: 401,
    description: 'Kredensial tidak valid',
  })
  @ApiResponse({
    status: 403,
    description: 'Email belum diverifikasi',
  })
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const tokens = await this.authService.loginByCredential(dto);
    this.setAuthCookies(res, tokens);
    return tokens;
  }

  // ─── Refresh ───────────────────────────────────────────────────────────────

  @ApiOperation({ summary: 'Tukar refresh_token dengan access_token baru' })
  @ApiBody({
    schema: {
      properties: { refresh_token: { type: 'string' } },
      required: ['refresh_token'],
    },
  })
  @ApiResponse({ status: 200, description: 'access_token baru' })
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  async refreshToken(
    @Body('refresh_token') refreshToken: string | undefined,
    @Req() req: { headers?: { cookie?: string } },
    @Res({ passthrough: true }) res: Response,
  ) {
    const effectiveRefreshToken =
      refreshToken ?? this.readCookie(req, 'refresh_token');

    const refreshed = await this.authService.refreshTokens(
      effectiveRefreshToken ?? '',
    );
    this.setAuthCookies(res, refreshed);
    return refreshed;
  }

  // ─── Password Recovery ─────────────────────────────────────────────────────

  @ApiOperation({
    summary:
      'Request reset password via email. Jika email terdaftar, link reset dikirim.',
  })
  @ApiResponse({ status: 200, description: 'Link reset password dikirim' })
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPasswordByEmail(dto.email);
  }

  @ApiOperation({
    summary:
      'Cek NIK lembaga dan request reset password jika email cocok dengan akun.',
  })
  @ApiResponse({
    status: 200,
    description: 'NIK valid atau link reset dikirim',
  })
  @Post('forgot-password/nik')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  forgotPasswordByNik(@Body() dto: ForgotPasswordNikDto) {
    return this.authService.forgotPasswordByNikAndEmail(
      dto.nik_lembaga,
      dto.email,
    );
  }

  @ApiOperation({
    summary:
      'Reset password menggunakan token dari email. Password baru harus berbeda dari sebelumnya.',
  })
  @ApiResponse({ status: 200, description: 'Password berhasil direset' })
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(
      dto.token,
      dto.newPassword,
      dto.confirmPassword,
    );
  }

  // ─── Logout ────────────────────────────────────────────────────────────────

  @ApiOperation({ summary: 'Logout dan hapus auth cookie' })
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  logout(@Res({ passthrough: true }) res: Response) {
    this.clearAuthCookies(res);
    return { message: 'Logout berhasil' };
  }

  // ─── Profile ───────────────────────────────────────────────────────────────

  @ApiOperation({ summary: 'Ambil data user yang sedang login' })
  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('me')
  getProfile(@CurrentUser() user: SafeUser) {
    return user;
  }

  @ApiOperation({ summary: 'Update profil user yang sedang login' })
  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Patch('me')
  updateProfile(@CurrentUser() user: SafeUser, @Body() dto: UpdateProfileDto) {
    return this.authService.updateProfile(user.user_id, dto);
  }

  @ApiOperation({ summary: 'Ubah password user yang sedang login' })
  @ApiBearerAuth('access-token')
  @ApiResponse({ status: 200, description: 'Password berhasil diperbarui' })
  @UseGuards(JwtAuthGuard)
  @Patch('me/password')
  changePassword(
    @CurrentUser() user: SafeUser,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.authService.changePassword(user.user_id, dto);
  }

  // ─── Admin-only examples ──────────────────────────────────────────────────

  @ApiOperation({ summary: '[ADMIN & SUPER_ADMIN] Contoh endpoint terbatas' })
  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Get('admin-only')
  adminOnly(@CurrentUser() user: SafeUser) {
    return { message: `Selamat datang Admin, ${user.email}`, role: user.role };
  }

  @ApiOperation({ summary: '[SUPER_ADMIN] Contoh endpoint khusus Super Admin' })
  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  @Get('super-admin-only')
  superAdminOnly(@CurrentUser() user: SafeUser) {
    return { message: `Halo Super Admin, ${user.email}` };
  }
}
