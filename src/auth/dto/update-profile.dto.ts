import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'Budi', description: 'Nama depan user' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  first_name?: string;

  @ApiPropertyOptional({
    example: 'Santoso',
    description: 'Nama belakang user',
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  last_name?: string;

  @ApiPropertyOptional({
    example: 'user@example.com',
    description:
      'Email user (akun lembaga tidak dapat mengubah email melalui endpoint profile).',
  })
  @IsOptional()
  @IsEmail({}, { message: 'Format email tidak valid' })
  email?: string;

  @ApiPropertyOptional({
    example: '081234567890',
    description:
      'Nomor HP user (akun lembaga tidak dapat mengubah no_hp/alamat melalui endpoint profile).',
  })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  no_telp?: string;

  @ApiPropertyOptional({
    example: 'Jl. Malioboro No. 10, Yogyakarta',
    description:
      'Alamat user (akun lembaga tidak dapat mengubah alamat/no_hp/nama_lembaga/masa_berlaku_sampai/email/nik_lembaga melalui endpoint profile).',
  })
  @IsOptional()
  @IsString()
  address?: string;
}
