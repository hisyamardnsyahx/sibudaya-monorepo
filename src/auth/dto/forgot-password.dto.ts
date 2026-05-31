import { IsEmail, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ForgotPasswordDto {
  @ApiProperty({
    example: 'lembaga@example.com',
    description: 'Email yang terdaftar untuk menerima link reset password',
  })
  @IsEmail({}, { message: 'Format email tidak valid' })
  @IsNotEmpty({ message: 'Email wajib diisi' })
  email: string;
}

export class ForgotPasswordNikDto {
  @ApiProperty({
    example: '3400000000000001',
    description: 'NIK lembaga yang terdaftar',
  })
  @IsNotEmpty({ message: 'NIK lembaga wajib diisi' })
  nik_lembaga: string;

  @ApiProperty({
    example: 'lembaga@example.com',
    description: 'Email akun lembaga. Kosongkan untuk cek NIK saja.',
    required: false,
  })
  @IsOptional()
  @IsEmail({}, { message: 'Format email tidak valid' })
  email?: string;
}
