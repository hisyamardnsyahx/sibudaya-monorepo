import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class UpdateAdminLembagaDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  nama_lembaga?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  nik_lembaga?: string;

  @ApiPropertyOptional({ description: 'Format YYYY-MM-DD' })
  @IsOptional()
  @IsString()
  masa_berlaku_sampai?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  jenis_kesenian?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  kepala_nama_depan?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  kepala_nama_belakang?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(16)
  kepala_nik_ktp?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail({}, { message: 'Format email tidak valid' })
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(20)
  no_hp?: string;

  @ApiPropertyOptional({ example: 'Jl. Malioboro No. 1' })
  @IsString()
  @IsOptional()
  alamat?: string;

  @ApiPropertyOptional({ example: 'DAERAH ISTIMEWA YOGYAKARTA' })
  @IsString()
  @IsOptional()
  provinsi?: string;

  @ApiPropertyOptional({ example: 'KOTA YOGYAKARTA' })
  @IsString()
  @IsOptional()
  kabupaten_kota?: string;

  @ApiPropertyOptional({ example: 'GEDONGTENGEN' })
  @IsString()
  @IsOptional()
  kecamatan?: string;

  @ApiPropertyOptional({ example: 'SOSROMENDURAN' })
  @IsString()
  @IsOptional()
  kelurahan_desa?: string;

  @ApiPropertyOptional({ example: '55271' })
  @IsString()
  @IsOptional()
  @MaxLength(10)
  kode_pos?: string;

  @ApiPropertyOptional({ example: '1234567890' })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  nomor_rekening?: string;

  @ApiPropertyOptional({ example: 'Budi Santoso' })
  @IsString()
  @IsOptional()
  @MaxLength(150)
  nama_pemegang_rekening?: string;

  @ApiPropertyOptional({ example: 'Bank Mandiri' })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  nama_bank?: string;
}

export class UpdateAdminLembagaPasswordDto {
  @ApiPropertyOptional({
    example: 'PasswordBaru123!',
    description: 'Password baru minimal 8 karakter',
  })
  @IsOptional()
  @IsString()
  @MinLength(8, { message: 'Password minimal 8 karakter' })
  @MaxLength(64, { message: 'Password maksimal 64 karakter' })
  password?: string;

  @ApiPropertyOptional({
    example: 'PasswordBaru123!',
    description: 'Konfirmasi password baru',
  })
  @IsOptional()
  @IsString()
  confirm_password?: string;
}
