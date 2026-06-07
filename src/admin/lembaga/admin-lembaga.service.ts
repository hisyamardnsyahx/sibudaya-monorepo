import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../prisma/prisma.service';
import { UploadService } from '../../common/upload/upload.service';
import { STATUS } from '../../common/constants/status.constants';
import {
  UpdateAdminLembagaDto,
  UpdateAdminLembagaPasswordDto,
} from './dto/admin-lembaga.dto';

@Injectable()
export class AdminLembagaService {
  private readonly SALT_ROUNDS = 12;

  constructor(
    private readonly prisma: PrismaService,
    private readonly uploadService: UploadService,
  ) {}

  private isLembagaActive(lembaga: {
    masa_berlaku_sampai?: Date | null;
    users?: { is_email_verified?: boolean | null } | null;
  }) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiryDate = lembaga.masa_berlaku_sampai
      ? new Date(lembaga.masa_berlaku_sampai)
      : null;
    expiryDate?.setHours(0, 0, 0, 0);

    return Boolean(
      lembaga.users?.is_email_verified && expiryDate && expiryDate >= today,
    );
  }

  async findAllLembaga() {
    const lembagas = await this.prisma.lembaga_budaya.findMany({
      include: {
        users: {
          select: {
            email: true,
            is_email_verified: true,
          },
        },
        _count: {
          select: {
            pengajuan: true,
          },
        },
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    return lembagas.map((lembaga) => {
      const isAktif = this.isLembagaActive(lembaga);

      return {
        lembaga_id: lembaga.lembaga_id,
        user_id: lembaga.user_id,
        nama_lembaga: lembaga.nama_lembaga,
        nik_lembaga: lembaga.nik_lembaga,
        jenis_lembaga: lembaga.jenis_kesenian,
        alamat: lembaga.alamat,
        provinsi: lembaga.provinsi,
        kabupaten_kota: lembaga.kabupaten_kota,
        kecamatan: lembaga.kecamatan,
        kelurahan_desa: lembaga.kelurahan_desa,
        kode_pos: lembaga.kode_pos,
        no_hp: lembaga.no_hp,
        email: lembaga.email,
        nomor_rekening: lembaga.nomor_rekening,
        nama_bank: lembaga.nama_bank,
        nama_pemegang_rekening: lembaga.nama_pemegang_rekening,
        masa_berlaku_sampai: lembaga.masa_berlaku_sampai,
        status_verifikasi: lembaga.status_verifikasi,
        catatan_verifikasi: lembaga.catatan_verifikasi,
        total_pengajuan: lembaga._count.pengajuan,
        status: isAktif ? 'Aktif' : 'Non-Aktif',
      };
    });
  }

  async findLembagaById(lembagaId: string) {
    const lembaga = await this.prisma.lembaga_budaya.findUnique({
      where: { lembaga_id: lembagaId },
      include: {
        users: {
          select: {
            email: true,
            no_telp: true,
            avatar_file: true,
            is_email_verified: true,
            created_at: true,
          },
        },
        kepala_lembaga: true,
        pengajuan: {
          include: {
            paket_fasilitasi: true,
          },
          orderBy: {
            tanggal_pengajuan: 'desc',
          },
        },
      },
    });

    if (!lembaga) {
      throw new NotFoundException('Lembaga tidak ditemukan');
    }

    const riwayat_pentas = lembaga.pengajuan.filter(
      (p) => p.jenis_fasilitasi_id === 1,
    );
    const riwayat_hibah = lembaga.pengajuan.filter(
      (p) => p.jenis_fasilitasi_id === 2,
    );

    const pentas_disetujui = riwayat_pentas.filter(
      (p) => p.status === STATUS.DISETUJUI || p.status === STATUS.SELESAI,
    ).length;
    const pentas_ditolak = riwayat_pentas.filter(
      (p) => p.status === STATUS.DITOLAK,
    ).length;

    const hibah_disetujui = riwayat_hibah.filter(
      (p) => p.status === STATUS.DISETUJUI || p.status === STATUS.SELESAI,
    ).length;
    const hibah_ditolak = riwayat_hibah.filter(
      (p) => p.status === STATUS.DITOLAK,
    ).length;

    return {
      ...lembaga,
      pengajuan: undefined, // Hilangkan pengajuan raw
      statistik: {
        pentas: {
          disetujui: pentas_disetujui,
          ditolak: pentas_ditolak,
          total: riwayat_pentas.length,
        },
        hibah: {
          disetujui: hibah_disetujui,
          ditolak: hibah_ditolak,
          total: riwayat_hibah.length,
        },
      },
      riwayat_pentas: riwayat_pentas.map((p) => ({
        pengajuan_id: p.pengajuan_id,
        nama_kegiatan: p.judul_kegiatan,
        tanggal_pengajuan: p.tanggal_pengajuan,
        status: p.status,
        paket_disetujui: p.paket_fasilitasi?.nama_paket ?? '-',
      })),
      riwayat_hibah: riwayat_hibah.map((p) => ({
        pengajuan_id: p.pengajuan_id,
        nama_kegiatan: p.nama_penerima,
        tanggal_pengajuan: p.tanggal_pengajuan,
        status: p.status,
        paket_disetujui: p.paket_fasilitasi?.nama_paket ?? '-',
      })),
      status: this.isLembagaActive(lembaga) ? 'Aktif' : 'Non-Aktif',
    };
  }

  async updateLembagaInfo(
    lembagaId: string,
    dto: UpdateAdminLembagaDto,
    files?: {
      sertifikat_file?: Express.Multer.File[];
      file_ktp?: Express.Multer.File[];
    },
  ) {
    const lembaga = await this.prisma.lembaga_budaya.findUnique({
      where: { lembaga_id: lembagaId },
      include: {
        kepala_lembaga: true,
        users: true,
      },
    });

    if (!lembaga) {
      throw new NotFoundException('Lembaga tidak ditemukan');
    }

    // Cek duplikasi email
    if (dto.email && dto.email !== lembaga.email) {
      const existingEmail = await this.prisma.users.findUnique({
        where: { email: dto.email.toLowerCase() },
      });
      if (existingEmail) {
        throw new ConflictException('Email sudah terdaftar oleh pengguna lain');
      }
    }

    const isNikLembagaChanged =
      !!dto.nik_lembaga && dto.nik_lembaga !== lembaga.nik_lembaga;

    if (isNikLembagaChanged) {
      throw new ForbiddenException('NIK lembaga tidak dapat diubah.');
    }

    const sertifikatFile = files?.sertifikat_file?.[0];
    const ktpFile = files?.file_ktp?.[0];

    const sertifikatPath = sertifikatFile
      ? this.uploadService.moveMulterFileToFolder(
          sertifikatFile,
          'uploads/sertifikat',
        )
      : undefined;
    const ktpPath = ktpFile
      ? this.uploadService.moveMulterFileToFolder(ktpFile, 'uploads/ktp')
      : undefined;

    const masaBerlakuSampai = dto.masa_berlaku_sampai
      ? new Date(dto.masa_berlaku_sampai)
      : undefined;

    return this.prisma.$transaction(async (tx) => {
      // 1. Update Users
      if (dto.email || dto.no_hp) {
        await tx.users.update({
          where: { user_id: lembaga.user_id },
          data: {
            ...(dto.email && { email: dto.email.toLowerCase() }),
            ...(dto.no_hp && { no_telp: dto.no_hp }),
          },
        });
      }

      // 2. Update Kepala Lembaga
      if (
        lembaga.kepala_lembaga &&
        (dto.kepala_nama_depan ||
          dto.kepala_nama_belakang ||
          dto.kepala_nik_ktp ||
          ktpPath)
      ) {
        await tx.kepala_lembaga.update({
          where: { kepala_id: lembaga.kepala_lembaga.kepala_id },
          data: {
            ...(dto.kepala_nama_depan && { nama_depan: dto.kepala_nama_depan }),
            ...(dto.kepala_nama_belakang && {
              nama_belakang: dto.kepala_nama_belakang,
            }),
            ...(dto.kepala_nik_ktp && { nik_ktp: dto.kepala_nik_ktp }),
            ...(ktpPath && { file_ktp: ktpPath }),
          },
        });
      }

      // 3. Update Lembaga Budaya
      const updatedLembaga = await tx.lembaga_budaya.update({
        where: { lembaga_id: lembagaId },
        data: {
          ...(dto.nama_lembaga && { nama_lembaga: dto.nama_lembaga }),
          ...(dto.jenis_kesenian && { jenis_kesenian: dto.jenis_kesenian }),
          ...(dto.email && { email: dto.email.toLowerCase() }),
          ...(dto.no_hp && { no_hp: dto.no_hp }),
          ...(dto.alamat && { alamat: dto.alamat }),
          ...(dto.provinsi && { provinsi: dto.provinsi }),
          ...(dto.kabupaten_kota && { kabupaten_kota: dto.kabupaten_kota }),
          ...(dto.kecamatan && { kecamatan: dto.kecamatan }),
          ...(dto.kelurahan_desa && { kelurahan_desa: dto.kelurahan_desa }),
          ...(dto.kode_pos && { kode_pos: dto.kode_pos }),
          ...(dto.nomor_rekening && { nomor_rekening: dto.nomor_rekening }),
          ...(dto.nama_pemegang_rekening && {
            nama_pemegang_rekening: dto.nama_pemegang_rekening,
          }),
          ...(dto.nama_bank && { nama_bank: dto.nama_bank }),
          ...(masaBerlakuSampai && { masa_berlaku_sampai: masaBerlakuSampai }),
          ...(sertifikatPath && { sertifikat_file: sertifikatPath }),
        },
      });

      if (masaBerlakuSampai || sertifikatPath) {
        await tx.sertifikat_nik.updateMany({
          where: { lembaga_id: lembagaId },
          data: {
            ...(masaBerlakuSampai && {
              tanggal_berlaku_sampai: masaBerlakuSampai,
            }),
            ...(sertifikatPath && { file_path: sertifikatPath }),
          },
        });
      }

      return updatedLembaga;
    });
  }

  async updateAvatar(lembagaId: string, file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('File avatar wajib diunggah');
    }

    const lembaga = await this.prisma.lembaga_budaya.findUnique({
      where: { lembaga_id: lembagaId },
    });

    if (!lembaga) {
      throw new NotFoundException('Lembaga tidak ditemukan');
    }

    const avatarPath = this.uploadService.buildFilePathFromMulter(file);

    await this.prisma.users.update({
      where: { user_id: lembaga.user_id },
      data: { avatar_file: avatarPath },
    });

    return { message: 'Avatar berhasil diperbarui', avatar_file: avatarPath };
  }

  async updatePassword(lembagaId: string, dto: UpdateAdminLembagaPasswordDto) {
    if (dto.password && dto.confirm_password) {
      if (dto.password !== dto.confirm_password) {
        throw new BadRequestException(
          'Password dan konfirmasi password tidak cocok',
        );
      }
    } else {
      throw new BadRequestException(
        'Password dan konfirmasi password wajib diisi',
      );
    }

    const lembaga = await this.prisma.lembaga_budaya.findUnique({
      where: { lembaga_id: lembagaId },
    });

    if (!lembaga) {
      throw new NotFoundException('Lembaga tidak ditemukan');
    }

    const password_hash = await bcrypt.hash(dto.password, this.SALT_ROUNDS);

    await this.prisma.users.update({
      where: { user_id: lembaga.user_id },
      data: { password_hash },
    });

    return { message: 'Password berhasil diperbarui' };
  }

  async deleteLembaga(lembagaId: string) {
    const lembaga = await this.prisma.lembaga_budaya.findUnique({
      where: { lembaga_id: lembagaId },
    });

    if (!lembaga) {
      throw new NotFoundException('Lembaga tidak ditemukan');
    }

    // Cascade hapus User, otomatis akan menghapus lembaga_budaya, kepala_lembaga, pengajuan, dll.
    await this.prisma.users.delete({
      where: { user_id: lembaga.user_id },
    });

    return { message: 'Akun lembaga berhasil dihapus' };
  }
}
