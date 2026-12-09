import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'Sanggar Tribhuwana' })
  @IsString()
  @IsNotEmpty({ message: 'Nama lembaga wajib diisi' })
  @MaxLength(255)
  nama_lembaga: string;

  @ApiProperty({ example: 'Sanggar Tari' })
  @IsString()
  @IsNotEmpty({ message: 'Jenis lembaga wajib diisi' })
  @MaxLength(50)
  jenis_kesenian: string;

  @ApiProperty({ example: 'Jl. Malioboro No. 1' })
  @IsString()
  @IsNotEmpty({ message: 'Alamat wajib diisi' })
  alamat: string;

  @ApiProperty({ example: 'DAERAH ISTIMEWA YOGYAKARTA' })
  @IsString()
  @IsNotEmpty({ message: 'Provinsi wajib diisi' })
  provinsi: string;

  @ApiProperty({ example: 'KOTA YOGYAKARTA' })
  @IsString()
  @IsNotEmpty({ message: 'Kabupaten/Kota wajib diisi' })
  kabupaten_kota: string;

  @ApiProperty({ example: 'GEDONGTENGEN' })
  @IsString()
  @IsNotEmpty({ message: 'Kecamatan wajib diisi' })
  kecamatan: string;

  @ApiProperty({ example: 'SOSROMENDURAN' })
  @IsString()
  @IsNotEmpty({ message: 'Kelurahan/Desa wajib diisi' })
  kelurahan_desa: string;

  @ApiProperty({ example: '55271' })
  @IsString()
  @IsNotEmpty({ message: 'Kode pos wajib diisi' })
  @MaxLength(10)
  kode_pos: string;

  @ApiProperty({ example: '08123456789' })
  @IsString()
  @IsNotEmpty({ message: 'No HP wajib diisi' })
  @MaxLength(20)
  no_hp: string;

  @ApiProperty({ example: 'lembaga@example.com' })
  @IsEmail({}, { message: 'Format email tidak valid' })
  @IsNotEmpty({ message: 'Email wajib diisi' })
  email: string;

  @ApiProperty({ example: 'LB-2026-0001' })
  @IsString()
  @IsNotEmpty({ message: 'NIK lembaga wajib diisi' })
  @MaxLength(100)
  nik_lembaga: string;

  @ApiProperty({
    example: '2027-12-31',
    description: 'Format YYYY-MM-DD',
  })
  @IsString()
  @IsNotEmpty({ message: 'Tanggal masa berlaku NIK wajib diisi' })
  masa_berlaku_sampai: string;

  @ApiPropertyOptional({ example: '1234567890' })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  nomor_rekening?: string;

  @ApiPropertyOptional({ example: 'Bank BPD DIY' })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  nama_bank?: string;

  @ApiPropertyOptional({ example: 'Sanggar Tribhuwana' })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  nama_pemegang_rekening?: string;

  @ApiProperty({ example: '3401010101010001' })
  @IsString()
  @IsNotEmpty({ message: 'NIK KTP kepala lembaga wajib diisi' })
  @MaxLength(16)
  kepala_nik_ktp: string;

  @ApiProperty({ example: 'Budi' })
  @IsString()
  @IsNotEmpty({ message: 'Nama depan kepala lembaga wajib diisi' })
  @MaxLength(100)
  kepala_nama_depan: string;

  @ApiProperty({ example: 'Santoso' })
  @IsString()
  @IsNotEmpty({ message: 'Nama belakang kepala lembaga wajib diisi' })
  @MaxLength(100)
  kepala_nama_belakang: string;

  @ApiProperty({
    example: 'Password123!',
    description: 'Password minimal 8 karakter',
  })
  @IsString()
  @IsNotEmpty({ message: 'Password wajib diisi' })
  @MinLength(8, { message: 'Password minimal 8 karakter' })
  @MaxLength(64, { message: 'Password maksimal 64 karakter' })
  password: string;

  @ApiProperty({
    example: 'Password123!',
    description: 'Konfirmasi password — harus sama dengan password',
  })
  @IsString()
  @IsNotEmpty({ message: 'Konfirmasi password wajib diisi' })
  confirm_password: string;
}
