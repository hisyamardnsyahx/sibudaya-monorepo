import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class UpdateLembagaProfileDto {
  @ApiPropertyOptional({
    description:
      'Field ini tidak dapat diubah melalui akun lembaga (dibatasi oleh policy service).',
  })
  @IsString()
  @IsOptional()
  alamat?: string;

  @ApiPropertyOptional({
    description:
      'Field ini tidak dapat diubah melalui akun lembaga (dibatasi oleh policy service).',
  })
  @IsString()
  @IsOptional()
  @MaxLength(20)
  no_hp?: string;

  @ApiPropertyOptional({
    description: 'Nomor rekening lembaga (boleh diubah oleh akun lembaga).',
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  nomor_rekening?: string;

  @ApiPropertyOptional({
    description: 'Nama bank lembaga (boleh diubah oleh akun lembaga).',
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  nama_bank?: string;

  @ApiPropertyOptional({
    description:
      'Nama pemegang rekening lembaga (boleh diubah oleh akun lembaga).',
  })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  nama_pemegang_rekening?: string;

  @ApiPropertyOptional({
    description:
      'NIK lembaga bersifat immutable dan tidak dapat diubah oleh role apa pun.',
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  nik_lembaga?: string;

  @ApiPropertyOptional({
    description:
      'Field ini tidak dapat diubah melalui akun lembaga (dibatasi oleh policy service).',
  })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  nama_lembaga?: string;

  @ApiPropertyOptional({
    description:
      'Field ini tidak dapat diubah melalui akun lembaga (format YYYY-MM-DD, dibatasi oleh policy service).',
  })
  @IsString()
  @IsOptional()
  masa_berlaku_sampai?: string;

  @ApiPropertyOptional({
    description:
      'Field ini tidak dapat diubah melalui akun lembaga (dibatasi oleh policy service).',
  })
  @IsString()
  @IsOptional()
  sertifikat_file?: string;

  @ApiPropertyOptional({
    description:
      'Field ini tidak dapat diubah melalui akun lembaga (dibatasi oleh policy service).',
  })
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
