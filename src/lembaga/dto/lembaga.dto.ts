import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class UpdateLembagaProfileDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  alamat?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  @MaxLength(20)
  no_hp?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  @MaxLength(100)
  nomor_rekening?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  @MaxLength(100)
  nama_bank?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  @MaxLength(255)
  nama_pemegang_rekening?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  @MaxLength(100)
  nik_lembaga?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  @MaxLength(255)
  nama_lembaga?: string;

  @ApiPropertyOptional({ description: 'Format YYYY-MM-DD' })
  @IsString()
  @IsOptional()
  masa_berlaku_sampai?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  sertifikat_file?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  email?: string;
}

export class UpdateKepalaLembagaDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  @MaxLength(100)
  nama_depan?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  @MaxLength(100)
  nama_belakang?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  @MaxLength(16)
  nik_ktp?: string;
}

export class UploadSertifikatNikDto {
  @ApiPropertyOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nomor_nik!: string;

  @ApiPropertyOptional({ description: 'Format YYYY-MM-DD' })
  @IsDateString()
  @IsNotEmpty()
  tanggal_terbit!: string;

  @ApiPropertyOptional({ description: 'Format YYYY-MM-DD' })
  @IsDateString()
  @IsNotEmpty()
  tanggal_berlaku_sampai!: string;
}
