import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiPropertyOptional({
    example: 'NIK-LBG-2026-0001',
    description: 'Nomor Induk Kebudayaan (untuk akun lembaga)',
  })
  @ValidateIf((o: LoginDto) => !o.email)
  @IsString()
  @IsNotEmpty({ message: 'NIK lembaga wajib diisi jika email tidak dikirim' })
  @IsOptional()
  nik_lembaga?: string;

  @ApiPropertyOptional({
    example: 'user@fasilitasi.go.id',
    description: 'Email login untuk akun lembaga, admin, atau superadmin',
  })
  @ValidateIf((o: LoginDto) => !o.nik_lembaga)
  @IsEmail({}, { message: 'Format email tidak valid' })
  @IsNotEmpty({ message: 'Email wajib diisi jika nik_lembaga tidak dikirim' })
  @IsOptional()
  email?: string;

  @ApiProperty({ example: 'Password123!' })
  @IsString()
  @IsNotEmpty({ message: 'Password wajib diisi' })
  password: string;
}
