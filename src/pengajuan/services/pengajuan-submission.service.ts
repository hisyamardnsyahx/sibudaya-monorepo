import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { UploadService } from '../../common/upload/upload.service';
import { STATUS } from '../../common/constants/status.constants';
import { PENGAJUAN_INCLUDE_BASE_WITH_LEMBAGA } from '../../common/constants/pengajuan-include.constants';
import {
  CreatePengajuanHibahDto,
  CreatePengajuanPentasDto,
} from '../dto/create-pengajuan.dto';
import { PengajuanNotifierService } from './pengajuan-notifier.service';

@Injectable()
export class PengajuanSubmissionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly uploadService: UploadService,
    private readonly notifierService: PengajuanNotifierService,
  ) {}

  async submitPentas(
    userId: string,
    dto: CreatePengajuanPentasDto,
    proposalFile: Express.Multer.File,
  ) {
    if (!proposalFile) {
      throw new BadRequestException('File proposal wajib diunggah');
    }

    const lembaga = await this.getLembagaOrThrow(userId);
    await this.assertNoActiveSubmission(lembaga.lembaga_id, 1);

    const activePentas = await this.prisma.pengajuan.findFirst({
      where: {
        lembaga_id: lembaga.lembaga_id,
        jenis_fasilitasi_id: 1,
        status: {
          notIn: [STATUS.DITOLAK, STATUS.SELESAI],
        },
      },
    });

    if (activePentas) {
      throw new BadRequestException(
        'Anda memiliki pengajuan fasilitasi pentas yang sedang dalam proses.',
      );
    }

    const proposalPath =
      this.uploadService.buildFilePathFromMulter(proposalFile);

    const paket = dto.paket_id
      ? await this.prisma.paket_fasilitasi.findFirst({
          where: {
            paket_id: dto.paket_id,
            jenis_fasilitasi_id: 1,
            deleted_at: null,
          },
        })
      : null;

    if (dto.paket_id && !paket) {
      throw new BadRequestException('Paket fasilitasi tidak valid');
    }

    if (paket && paket.frekuensi_pengajuan === 'SEKALI_SETAHUN') {
      const currentYear = new Date().getFullYear();
      const startOfYear = new Date(`${currentYear}-01-01T00:00:00.000Z`);
      const endOfYear = new Date(`${currentYear + 1}-01-01T00:00:00.000Z`);

      const existingPengajuan = await this.prisma.pengajuan.findFirst({
        where: {
          lembaga_id: lembaga.lembaga_id,
          jenis_fasilitasi_id: 1,
          tanggal_pengajuan: {
            gte: startOfYear,
            lt: endOfYear,
          },
          status: {
            notIn: [STATUS.DITOLAK],
          },
          paket_fasilitasi: {
            frekuensi_pengajuan: 'SEKALI_SETAHUN',
          },
        },
      });

      if (existingPengajuan) {
        throw new BadRequestException(
          'Anda sudah mengajukan paket dengan kategori 1 kali per tahun pada tahun ini. Anda tidak dapat mengajukan paket kategori ini lagi.',
        );
      }
    }

    const result = await this.prisma.$transaction(
      async (tx) => {
        if (paket) {
          await this.assertPackageQuotaAvailable(
            tx,
            paket.paket_id,
            paket.kuota,
          );
        }

        return tx.pengajuan.create({
          data: {
            lembaga_id: lembaga.lembaga_id,
            jenis_fasilitasi_id: 1,
            paket_id: paket?.paket_id ?? null,
            jenis_kegiatan: dto.jenis_kegiatan,
            email_pic: dto.email,
            no_hp_pic: dto.no_hp,
            judul_kegiatan: dto.judul_kegiatan,
            tujuan_kegiatan: dto.tujuan_kegiatan,
            lokasi_kegiatan: dto.lokasi_kegiatan,
            tanggal_mulai: new Date(dto.tanggal_mulai),
            tanggal_selesai: new Date(dto.tanggal_selesai),
            total_pengajuan_dana: dto.total_pengajuan_dana,
            nomor_rekening: dto.nomor_rekening,
            nama_pemegang_rekening: dto.nama_pemegang_rekening,
            nama_bank: dto.nama_bank,
            alamat_pengiriman: dto.alamat_lembaga,
            proposal_file: proposalPath,
            status: STATUS.DALAM_PROSES,
            status_pemeriksaan: STATUS.DALAM_PROSES,
          },
          include: PENGAJUAN_INCLUDE_BASE_WITH_LEMBAGA,
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );

    await this.notifierService.kirimKeAdminDanSuperAdmin(
      'Pengajuan Fasilitasi Pentas Baru',
      `Ada pengajuan Fasilitasi Pentas baru yang perlu diperiksa (${dto.judul_kegiatan ?? ''}).`,
      userId,
    );

    return result;
  }

  async submitHibah(
    userId: string,
    dto: CreatePengajuanHibahDto,
    proposalFile: Express.Multer.File,
  ) {
    if (!proposalFile) {
      throw new BadRequestException('File proposal wajib diunggah');
    }

    const lembaga = await this.getLembagaOrThrow(userId);
    await this.assertNoActiveSubmission(lembaga.lembaga_id, 2);

    const activeHibah = await this.prisma.pengajuan.findFirst({
      where: {
        lembaga_id: lembaga.lembaga_id,
        jenis_fasilitasi_id: 2,
        status: {
          notIn: [STATUS.DITOLAK, STATUS.SELESAI],
        },
      },
    });

    if (activeHibah) {
      throw new BadRequestException(
        'Anda memiliki pengajuan fasilitasi hibah yang sedang dalam proses.',
      );
    }

    const proposalPath =
      this.uploadService.buildFilePathFromMulter(proposalFile);

    const paket = dto.paket_id
      ? await this.prisma.paket_fasilitasi.findFirst({
          where: {
            paket_id: dto.paket_id,
            jenis_fasilitasi_id: 2,
            deleted_at: null,
          },
        })
      : null;

    if (dto.paket_id && !paket) {
      throw new BadRequestException('Paket fasilitasi tidak valid');
    }

    if (paket && paket.frekuensi_pengajuan === 'SEKALI_SETAHUN') {
      const currentYear = new Date().getFullYear();
      const startOfYear = new Date(`${currentYear}-01-01T00:00:00.000Z`);
      const endOfYear = new Date(`${currentYear + 1}-01-01T00:00:00.000Z`);

      const existingPengajuan = await this.prisma.pengajuan.findFirst({
        where: {
          lembaga_id: lembaga.lembaga_id,
          jenis_fasilitasi_id: 2,
          tanggal_pengajuan: {
            gte: startOfYear,
            lt: endOfYear,
          },
          status: {
            notIn: [STATUS.DITOLAK],
          },
          paket_fasilitasi: {
            frekuensi_pengajuan: 'SEKALI_SETAHUN',
          },
        },
      });

      if (existingPengajuan) {
        throw new BadRequestException(
          'Anda sudah mengajukan paket dengan kategori 1 kali per tahun pada tahun ini. Anda tidak dapat mengajukan paket kategori ini lagi.',
        );
      }
    }

    const result = await this.prisma.$transaction(
      async (tx) => {
        if (paket) {
          await this.assertPackageQuotaAvailable(
            tx,
            paket.paket_id,
            paket.kuota,
          );
        }

        return tx.pengajuan.create({
          data: {
            lembaga_id: lembaga.lembaga_id,
            jenis_fasilitasi_id: 2,
            paket_id: paket?.paket_id ?? null,
            jenis_kegiatan: dto.jenis_kegiatan,
            email_pic: dto.email_penerima,
            no_hp_pic: dto.no_hp_penerima,
            nama_penerima: dto.nama_penerima,
            alamat_pengiriman: dto.alamat_pengiriman,
            provinsi: dto.provinsi,
            kabupaten_kota: dto.kabupaten_kota,
            kecamatan: dto.kecamatan,
            kelurahan_desa: dto.kelurahan_desa,
            kode_pos: dto.kode_pos,
            proposal_file: proposalPath,
            status: STATUS.DALAM_PROSES,
            status_pemeriksaan: STATUS.DALAM_PROSES,
          },
          include: PENGAJUAN_INCLUDE_BASE_WITH_LEMBAGA,
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );

    await this.notifierService.kirimKeAdminDanSuperAdmin(
      'Pengajuan Fasilitasi Hibah Baru',
      `Ada pengajuan Fasilitasi Hibah baru (${dto.nama_penerima ?? ''}) yang perlu diperiksa.`,
      userId,
    );

    return result;
  }

  private async getLembagaOrThrow(userId: string) {
    const lembaga = await this.prisma.lembaga_budaya.findUnique({
      where: { user_id: userId },
    });

    if (!lembaga) {
      throw new BadRequestException(
        'Anda belum mendaftarkan lembaga budaya. Daftarkan lembaga terlebih dahulu.',
      );
    }

    return lembaga;
  }

  private async assertNoActiveSubmission(
    lembagaId: string,
    jenisFasilitasiId: number,
  ) {
    const existingPengajuan = await this.prisma.pengajuan.findFirst({
      where: {
        lembaga_id: lembagaId,
        jenis_fasilitasi_id: jenisFasilitasiId,
        status: { notIn: [STATUS.DITOLAK, STATUS.SELESAI] },
      },
    });

    if (!existingPengajuan) {
      return;
    }

    const jenisLabel = jenisFasilitasiId === 1 ? 'pentas' : 'hibah';
    throw new BadRequestException(
      `Anda masih memiliki pengajuan ${jenisLabel} yang sedang diproses. Selesaikan pengajuan tersebut sebelum mengajukan ${jenisLabel} lagi.`,
    );
  }

  private async assertPackageQuotaAvailable(
    prisma: PrismaService | Prisma.TransactionClient,
    paketId: string,
    kuota: number,
  ) {
    const usedQuota = await prisma.pengajuan.count({
      where: {
        paket_id: paketId,
        status: { notIn: [STATUS.DITOLAK] },
      },
    });

    if (usedQuota >= kuota) {
      throw new BadRequestException(
        'Kuota paket fasilitasi sudah habis. Silakan pilih paket lain.',
      );
    }
  }
}
