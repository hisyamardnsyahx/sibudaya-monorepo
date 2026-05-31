import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UploadService } from '../common/upload/upload.service';
import {
  UpdateKepalaLembagaDto,
  UpdateLembagaProfileDto,
  UploadSertifikatNikDto,
} from './dto/lembaga.dto';

@Injectable()
export class LembagaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly uploadService: UploadService,
  ) {}

  private async findLembagaByUserOrThrow(userId: string) {
    const lembaga = await this.prisma.lembaga_budaya.findUnique({
      where: { user_id: userId },
      include: { kepala_lembaga: true, sertifikat_nik: true },
    });

    if (!lembaga) {
      throw new NotFoundException('Lembaga budaya tidak ditemukan');
    }

    return lembaga;
  }

  async getProfile(userId: string) {
    return this.findLembagaByUserOrThrow(userId);
  }

  async updateLembagaProfile(userId: string, dto: UpdateLembagaProfileDto) {
    await this.findLembagaByUserOrThrow(userId);

    const protectedFields = [
      'nik_lembaga',
      'nama_lembaga',
      'masa_berlaku_sampai',
      'sertifikat_file',
      'email',
    ].filter(
      (field) => dto[field as keyof UpdateLembagaProfileDto] !== undefined,
    );

    if (protectedFields.length > 0) {
      throw new ForbiddenException(
        'Perubahan NIK/nama lembaga/email/sertifikat/masa berlaku harus melalui admin dinas kebudayaan',
      );
    }

    return this.prisma.lembaga_budaya.update({
      where: { user_id: userId },
      data: {
        ...(dto.alamat !== undefined && { alamat: dto.alamat.trim() }),
        ...(dto.no_hp !== undefined && { no_hp: dto.no_hp.trim() }),
        ...(dto.nomor_rekening !== undefined && {
          nomor_rekening: dto.nomor_rekening.trim(),
        }),
        ...(dto.nama_bank !== undefined && { nama_bank: dto.nama_bank.trim() }),
        ...(dto.nama_pemegang_rekening !== undefined && {
          nama_pemegang_rekening: dto.nama_pemegang_rekening.trim(),
        }),
      },
      include: { kepala_lembaga: true },
    });
  }

  async updateKepalaLembaga(
    userId: string,
    dto: UpdateKepalaLembagaDto,
    file?: Express.Multer.File,
  ) {
    const lembaga = await this.findLembagaByUserOrThrow(userId);
    if (!lembaga.kepala_lembaga) {
      throw new NotFoundException('Data kepala lembaga tidak ditemukan');
    }

    if (!file && Object.keys(dto).length === 0) {
      throw new BadRequestException(
        'Tidak ada data yang dikirim untuk diperbarui',
      );
    }

    const filePath = file
      ? this.uploadService.replaceFileFromMulter(
          file,
          lembaga.kepala_lembaga.file_ktp,
        )
      : undefined;

    return this.prisma.kepala_lembaga.update({
      where: { lembaga_id: lembaga.lembaga_id },
      data: {
        ...(dto.nama_depan !== undefined && {
          nama_depan: dto.nama_depan.trim(),
        }),
        ...(dto.nama_belakang !== undefined && {
          nama_belakang: dto.nama_belakang.trim(),
        }),
        ...(dto.nik_ktp !== undefined && { nik_ktp: dto.nik_ktp.trim() }),
        ...(filePath !== undefined && { file_ktp: filePath }),
      },
    });
  }

  async uploadSertifikatNik(
    userId: string,
    dto: UploadSertifikatNikDto,
    file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('File sertifikat NIK wajib diunggah');
    }

    const lembaga = await this.findLembagaByUserOrThrow(userId);
    const filePath = this.uploadService.replaceFileFromMulter(
      file,
      lembaga.sertifikat_nik?.file_path,
    );

    return this.prisma.sertifikat_nik.upsert({
      where: { lembaga_id: lembaga.lembaga_id },
      create: {
        lembaga_id: lembaga.lembaga_id,
        nomor_nik: dto.nomor_nik.trim(),
        file_path: filePath,
        tanggal_terbit: new Date(dto.tanggal_terbit),
        tanggal_berlaku_sampai: new Date(dto.tanggal_berlaku_sampai),
      },
      update: {
        nomor_nik: dto.nomor_nik.trim(),
        file_path: filePath,
        tanggal_terbit: new Date(dto.tanggal_terbit),
        tanggal_berlaku_sampai: new Date(dto.tanggal_berlaku_sampai),
        status_verifikasi: 'PENDING',
        catatan_admin: null,
      },
    });
  }
}
