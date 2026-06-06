import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UploadService } from '../../common/upload/upload.service';
import { NotifikasiService } from '../../notifikasi/notifikasi.service';
import { STATUS } from '../../common/constants/status.constants';
import {
  FilterPengajuanDto,
  SetSurveyDto,
  SetujuiPemeriksaanDto,
  TolakSurveyDto,
  TolakLaporanDto,
  TolakPemeriksaanDto,
  UpdateTimelineStatusDto,
  UploadBuktiPencairanDto,
  UploadBuktiPengirimanDto,
  UploadSuratPersetujuanDto,
} from './dto/admin-pengajuan.dto';
import { AdminPengajuanQueryService } from './services/admin-pengajuan-query.service';

@Injectable()
export class AdminPengajuanService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly uploadService: UploadService,
    private readonly notifikasiService: NotifikasiService,
    private readonly queryService: AdminPengajuanQueryService,
  ) {}

  // ── List & Detail ─────────────────────────────────────────────────────────

  getDashboard(filter: FilterPengajuanDto) {
    return this.queryService.getDashboard(filter);
  }

  findAll(filter: FilterPengajuanDto) {
    return this.queryService.findAll(filter);
  }

  getStatistikPaket(jenisFasilitasiId?: number) {
    return this.queryService.getStatistikPaket(jenisFasilitasiId);
  }

  exportCsv(filter: FilterPengajuanDto, res: import('express').Response) {
    return this.queryService.exportCsv(filter, res);
  }

  async findDetail(pengajuanId: string) {
    const data = await this.prisma.pengajuan.findUnique({
      where: { pengajuan_id: pengajuanId },
      include: {
        lembaga_budaya: { include: { users: true, sertifikat_nik: true } },
        jenis_fasilitasi: true,
        paket_fasilitasi: true,
        surat_persetujuan: true,
        survey_lapangan: true,
        laporan_kegiatan: true,
        pencairan_dana: true,
        pengiriman_sarana: true,
      },
    });
    if (!data) throw new NotFoundException('Pengajuan tidak ditemukan');
    return data;
  }

  async findPaketTersedia(pengajuanId: string) {
    const pengajuan = await this.findDetailOrThrow(pengajuanId);
    const paketList = await this.prisma.paket_fasilitasi.findMany({
      where: {
        jenis_fasilitasi_id: pengajuan.jenis_fasilitasi_id,
        deleted_at: null,
      },
      orderBy: { nama_paket: 'asc' },
    });
    const hasOneYearUsage = await this.hasOneYearPackageUsage(
      pengajuan.lembaga_id,
      pengajuan.jenis_fasilitasi_id,
      pengajuan.pengajuan_id,
    );

    return paketList.map((paket) => {
      const unavailable =
        paket.frekuensi_pengajuan === 'SEKALI_SETAHUN' && hasOneYearUsage;
      return {
        ...paket,
        is_available: !unavailable,
        unavailable_reason: unavailable
          ? 'Lembaga sudah menerima/mengajukan paket kategori 1 kali per tahun pada tahun ini.'
          : null,
      };
    });
  }

  // ── Step 2: Pemeriksaan ───────────────────────────────────────────────────

  async setujuiPemeriksaan(pengajuanId: string, dto: SetujuiPemeriksaanDto) {
    const pengajuan = await this.findDetailOrThrow(pengajuanId);
    if (pengajuan.status_pemeriksaan !== STATUS.DALAM_PROSES) {
      throw new BadRequestException('Pemeriksaan sudah diproses sebelumnya');
    }

    // Pentas wajib ada paket_id
    if (pengajuan.jenis_fasilitasi_id === 1 && !dto.paket_id) {
      throw new BadRequestException(
        'Penetapan paket fasilitasi wajib diisi untuk Fasilitasi Pentas',
      );
    }

    if (dto.paket_id) {
      const paket = await this.prisma.paket_fasilitasi.findFirst({
        where: {
          paket_id: dto.paket_id,
          jenis_fasilitasi_id: pengajuan.jenis_fasilitasi_id,
          deleted_at: null,
        },
      });

      if (!paket) {
        throw new BadRequestException('Paket fasilitasi tidak valid');
      }

      if (
        paket.frekuensi_pengajuan === 'SEKALI_SETAHUN' &&
        (await this.hasOneYearPackageUsage(
          pengajuan.lembaga_id,
          pengajuan.jenis_fasilitasi_id,
          pengajuan.pengajuan_id,
        ))
      ) {
        throw new BadRequestException(
          'Lembaga sudah menerima/mengajukan paket kategori 1 kali per tahun pada tahun ini. Pilih paket berkali-kali atau tolak pengajuan.',
        );
      }
    }

    const userId = pengajuan.lembaga_budaya.user_id;
    const updateData: Record<string, unknown> = {
      status_pemeriksaan: STATUS.DISETUJUI,
      catatan_pemeriksaan: dto.catatan,
    };

    if (dto.paket_id !== undefined) {
      updateData.paket_id = dto.paket_id;
    }

    const updated = await this.prisma.pengajuan.update({
      where: { pengajuan_id: pengajuanId },
      data: updateData,
    });

    await this.kirimNotifikasiUserDanSuperAdmin(
      userId,
      'Pemeriksaan Pengajuan Disetujui',
      'Data pengajuan Anda telah diverifikasi dan dinyatakan sesuai ketentuan. Silakan tunggu informasi selanjutnya.',
    );

    return updated;
  }

  async tolakPemeriksaan(
    pengajuanId: string,
    dto: TolakPemeriksaanDto,
    suratFile?: Express.Multer.File,
  ) {
    const pengajuan = await this.findDetailOrThrow(pengajuanId);
    if (pengajuan.status_pemeriksaan !== STATUS.DALAM_PROSES) {
      throw new BadRequestException('Pemeriksaan sudah diproses sebelumnya');
    }

    const rejectionNote = dto.catatan_pemeriksaan?.trim();
    if (!rejectionNote) {
      throw new BadRequestException('Alasan penolakan wajib diisi');
    }

    let suratPath: string | undefined;
    if (suratFile) {
      suratPath = this.uploadService.replaceFileFromMulter(
        suratFile,
        pengajuan.surat_penolakan_file,
      );
    }

    const userId = pengajuan.lembaga_budaya.user_id;

    const updated = await this.prisma.pengajuan.update({
      where: { pengajuan_id: pengajuanId },
      data: {
        status_pemeriksaan: STATUS.DITOLAK,
        status: STATUS.DITOLAK,
        catatan_pemeriksaan: rejectionNote,
        ...(suratPath && { surat_penolakan_file: suratPath }),
      },
    });

    await this.kirimNotifikasiUserDanSuperAdmin(
      userId,
      'Pengajuan Ditolak',
      `Pemeriksaan data pengajuan ditolak dan pengajuan dihentikan. ${rejectionNote}`.trim(),
    );

    return updated;
  }

  // ── Step 3 Hibah: Survey Lapangan ─────────────────────────────────────────

  async setSurvey(pengajuanId: string, dto: SetSurveyDto) {
    const pengajuan = await this.findDetailOrThrow(pengajuanId);
    this.assertJenisHibah(pengajuan);
    this.assertPemeriksaanDisetujui(pengajuan);

    const userId = pengajuan.lembaga_budaya.user_id;

    const survey = await this.prisma.survey_lapangan.upsert({
      where: { pengajuan_id: pengajuanId },
      create: {
        pengajuan_id: pengajuanId,
        tanggal_survey: new Date(dto.tanggal_survey),
        status: STATUS.DALAM_PROSES,
        catatan: dto.catatan,
      },
      update: {
        tanggal_survey: new Date(dto.tanggal_survey),
        catatan: dto.catatan,
      },
    });

    await this.kirimNotifikasiUserDanSuperAdmin(
      userId,
      'Jadwal Survey Lapangan Ditetapkan',
      `Dinas Kebudayaan DIY akan melakukan survey lapangan pada ${dto.tanggal_survey}. Pastikan Anda dapat hadir pada tanggal tersebut.`,
    );

    return survey;
  }

  async selesaikanSurvey(pengajuanId: string) {
    const pengajuan = await this.findDetailOrThrow(pengajuanId);
    this.assertJenisHibah(pengajuan);

    if (!pengajuan.survey_lapangan) {
      throw new BadRequestException(
        'Tanggal survey belum ditetapkan oleh admin',
      );
    }

    const userId = pengajuan.lembaga_budaya.user_id;

    const survey = await this.prisma.survey_lapangan.update({
      where: { pengajuan_id: pengajuanId },
      data: { status: STATUS.SELESAI },
    });

    await this.kirimNotifikasiUserDanSuperAdmin(
      userId,
      'Survey Lapangan Selesai',
      'Survey lapangan telah dilaksanakan. Proses selanjutnya akan segera diinformasikan.',
    );

    return survey;
  }

  async tolakSurvey(
    pengajuanId: string,
    dto: TolakSurveyDto,
    suratFile?: Express.Multer.File,
  ) {
    const pengajuan = await this.findDetailOrThrow(pengajuanId);
    this.assertJenisHibah(pengajuan);

    if (!pengajuan.survey_lapangan) {
      throw new BadRequestException(
        'Tanggal survey belum ditetapkan oleh admin',
      );
    }
    if (pengajuan.survey_lapangan.status === STATUS.DITOLAK) {
      throw new BadRequestException('Survey lapangan sudah ditolak');
    }

    const userId = pengajuan.lembaga_budaya.user_id;

    let suratPath: string | undefined;
    if (suratFile) {
      suratPath = this.uploadService.replaceFileFromMulter(
        suratFile,
        pengajuan.surat_penolakan_file,
      );
    }

    await this.prisma.$transaction([
      this.prisma.survey_lapangan.update({
        where: { pengajuan_id: pengajuanId },
        data: { status: STATUS.DITOLAK, catatan: dto.catatan },
      }),
      this.prisma.pengajuan.update({
        where: { pengajuan_id: pengajuanId },
        data: {
          status: STATUS.DITOLAK,
          ...(suratPath && { surat_penolakan_file: suratPath }),
        },
      }),
    ]);

    await this.kirimNotifikasiUserDanSuperAdmin(
      userId,
      'Survey Lapangan Ditolak',
      `Pengajuan hibah tidak dapat dilanjutkan karena hasil survey lapangan ditolak. ${dto.catatan}`,
    );

    return { message: 'Survey lapangan ditolak dan pengajuan dihentikan' };
  }

  // ── Step: Surat Persetujuan (upload) ─────────────────────────────────────

  async uploadSuratPersetujuan(
    pengajuanId: string,
    dto: UploadSuratPersetujuanDto,
    file: Express.Multer.File,
  ) {
    if (!file)
      throw new BadRequestException('File surat persetujuan wajib diunggah');

    const pengajuan = await this.findDetailOrThrow(pengajuanId);
    this.assertPemeriksaanDisetujui(pengajuan);

    // For Hibah: survey must be SELESAI first
    if (
      pengajuan.jenis_fasilitasi_id === 2 &&
      pengajuan.survey_lapangan?.status !== 'SELESAI'
    ) {
      throw new BadRequestException('Survey lapangan belum selesai');
    }

    const filePath = this.uploadService.buildFilePath(
      file.destination.replace(process.cwd() + '/', ''),
      file.filename,
    );

    // delete old file if re-uploading
    if (pengajuan.surat_persetujuan?.file_path) {
      this.uploadService.deleteFile(pengajuan.surat_persetujuan.file_path);
    }

    const userId = pengajuan.lembaga_budaya.user_id;

    const surat = await this.prisma.surat_persetujuan.upsert({
      where: { pengajuan_id: pengajuanId },
      create: {
        pengajuan_id: pengajuanId,
        nomor_surat: dto.nomor_surat,
        file_path: filePath,
        tanggal_terbit: new Date(dto.tanggal_terbit),
        status: STATUS.DALAM_PROSES,
      },
      update: {
        nomor_surat: dto.nomor_surat,
        file_path: filePath,
        tanggal_terbit: new Date(dto.tanggal_terbit),
        status: STATUS.DALAM_PROSES,
      },
    });

    await this.kirimNotifikasiUserDanSuperAdmin(
      userId,
      'Surat Persetujuan Tersedia',
      'Surat persetujuan telah diterbitkan. Silakan unduh dan lakukan penandatanganan secara langsung di Kantor Dinas Kebudayaan DIY.',
    );

    return surat;
  }

  async konfirmasiSuratPersetujuan(pengajuanId: string) {
    const pengajuan = await this.findDetailOrThrow(pengajuanId);

    if (!pengajuan.surat_persetujuan) {
      throw new BadRequestException('Surat persetujuan belum diunggah');
    }
    if (pengajuan.surat_persetujuan.status === STATUS.SELESAI) {
      throw new BadRequestException('Surat persetujuan sudah dikonfirmasi');
    }

    const userId = pengajuan.lembaga_budaya.user_id;

    const surat = await this.prisma.surat_persetujuan.update({
      where: { pengajuan_id: pengajuanId },
      data: {
        status: STATUS.SELESAI,
        tanggal_konfirmasi: new Date(),
      },
    });

    await this.kirimNotifikasiUserDanSuperAdmin(
      userId,
      'Surat Persetujuan Dikonfirmasi',
      'Penandatanganan surat persetujuan telah dikonfirmasi di Kantor Dinas Kebudayaan DIY.',
    );

    return surat;
  }

  // ── Step: Laporan Kegiatan (admin actions) ────────────────────────────────

  async setujuiLaporan(pengajuanId: string) {
    const pengajuan = await this.findDetailOrThrow(pengajuanId);

    if (!pengajuan.laporan_kegiatan) {
      throw new BadRequestException(
        'Pemohon belum mengunggah laporan kegiatan',
      );
    }
    if (pengajuan.laporan_kegiatan.status !== STATUS.DALAM_PROSES) {
      throw new BadRequestException('Laporan sudah diproses sebelumnya');
    }

    const userId = pengajuan.lembaga_budaya.user_id;

    await this.prisma.laporan_kegiatan.update({
      where: { pengajuan_id: pengajuanId },
      data: { status: STATUS.DISETUJUI },
    });

    // For Pentas: create pencairan_dana record; for Hibah: mark pengajuan SELESAI
    if (pengajuan.jenis_fasilitasi_id === 1) {
      await this.prisma.pencairan_dana.upsert({
        where: { pengajuan_id: pengajuanId },
        create: { pengajuan_id: pengajuanId, status: STATUS.DALAM_PROSES },
        update: {},
      });

      await this.kirimNotifikasiUserDanSuperAdmin(
        userId,
        'Laporan Kegiatan Disetujui',
        'Laporan kegiatan Anda telah diverifikasi. Proses pencairan dana akan segera dilakukan.',
      );
    } else {
      // Hibah — selesai
      await this.prisma.pengajuan.update({
        where: { pengajuan_id: pengajuanId },
        data: { status: STATUS.SELESAI },
      });

      await this.kirimNotifikasiUserDanSuperAdmin(
        userId,
        'Pengajuan Selesai',
        'Laporan kegiatan telah diverifikasi. Proses fasilitasi hibah Anda dinyatakan selesai.',
      );
    }

    return { message: 'Laporan disetujui' };
  }

  async tolakLaporan(
    pengajuanId: string,
    dto: TolakLaporanDto,
    suratFile?: Express.Multer.File,
  ) {
    const pengajuan = await this.findDetailOrThrow(pengajuanId);

    if (!pengajuan.laporan_kegiatan) {
      throw new BadRequestException(
        'Pemohon belum mengunggah laporan kegiatan',
      );
    }
    if (pengajuan.laporan_kegiatan.status !== STATUS.DALAM_PROSES) {
      throw new BadRequestException('Laporan sudah diproses sebelumnya');
    }

    const rejectionNote = dto.catatan_admin?.trim();
    if (!rejectionNote) {
      throw new BadRequestException('Alasan penolakan wajib diisi');
    }

    let suratPath: string | undefined;
    if (suratFile) {
      suratPath = this.uploadService.replaceFileFromMulter(
        suratFile,
        pengajuan.surat_penolakan_file,
      );
    }

    const userId = pengajuan.lembaga_budaya.user_id;

    await this.prisma.$transaction(async (tx) => {
      await tx.laporan_kegiatan.update({
        where: { pengajuan_id: pengajuanId },
        data: { status: STATUS.DITOLAK, catatan_admin: rejectionNote },
      });

      await tx.pengajuan.update({
        where: { pengajuan_id: pengajuanId },
        data: { status: STATUS.DITOLAK },
      });
    });

    await this.prisma.pengajuan.update({
      where: { pengajuan_id: pengajuanId },
      data: {
        ...(suratPath && { surat_penolakan_file: suratPath }),
      },
    });

    await this.kirimNotifikasiUserDanSuperAdmin(
      userId,
      'Laporan Kegiatan Ditolak',
      `Laporan kegiatan ditolak dan pengajuan dihentikan. Alasan: ${rejectionNote}`,
    );

    return { message: 'Laporan ditolak' };
  }

  // ── Step Pentas: Pencairan Dana ───────────────────────────────────────────

  async uploadBuktiPencairan(
    pengajuanId: string,
    dto: UploadBuktiPencairanDto,
    file: Express.Multer.File,
  ) {
    if (!file)
      throw new BadRequestException('File bukti transfer wajib diunggah');

    const pengajuan = await this.findDetailOrThrow(pengajuanId);
    this.assertJenisPentas(pengajuan);

    if (!pengajuan.pencairan_dana) {
      throw new BadRequestException(
        'Tahap pencairan dana belum dibuka. Laporan kegiatan harus disetujui terlebih dahulu.',
      );
    }
    if (pengajuan.pencairan_dana.status !== STATUS.DALAM_PROSES) {
      throw new BadRequestException('Bukti transfer sudah diunggah');
    }

    const filePath = this.uploadService.replaceFileFromMulter(
      file,
      pengajuan.pencairan_dana.bukti_transfer,
    );

    const userId = pengajuan.lembaga_budaya.user_id;

    const data: {
      bukti_transfer: string;
      total_dana?: number;
      tanggal_pencairan?: Date;
      status: string;
    } = {
      bukti_transfer: filePath,
      status: STATUS.DALAM_PROSES,
    };

    if (dto.total_dana !== undefined) data.total_dana = dto.total_dana;
    if (dto.tanggal_pencairan)
      data.tanggal_pencairan = new Date(dto.tanggal_pencairan);

    const pencairan = await this.prisma.pencairan_dana.update({
      where: { pengajuan_id: pengajuanId },
      data,
    });

    await this.kirimNotifikasiUserDanSuperAdmin(
      userId,
      'Bukti Pencairan Dana Diunggah',
      'Bukti transfer dana fasilitasi telah diunggah oleh Dinas. Mohon menunggu konfirmasi penyelesaian.',
    );

    return pencairan;
  }

  async selesaikanPencairan(pengajuanId: string) {
    const pengajuan = await this.findDetailOrThrow(pengajuanId);
    this.assertJenisPentas(pengajuan);

    if (
      pengajuan.pencairan_dana?.status !== STATUS.DALAM_PROSES ||
      !pengajuan.pencairan_dana?.bukti_transfer
    ) {
      throw new BadRequestException(
        'Bukti transfer belum diunggah atau pencairan sudah selesai',
      );
    }

    const userId = pengajuan.lembaga_budaya.user_id;

    await this.prisma.$transaction([
      this.prisma.pencairan_dana.update({
        where: { pengajuan_id: pengajuanId },
        data: { status: STATUS.SELESAI },
      }),
      this.prisma.pengajuan.update({
        where: { pengajuan_id: pengajuanId },
        data: { status: STATUS.SELESAI },
      }),
    ]);

    await this.kirimNotifikasiUserDanSuperAdmin(
      userId,
      'Pencairan Dana Selesai',
      'Dana fasilitasi telah dicairkan ke rekening lembaga budaya Anda. Proses fasilitasi pentas dinyatakan selesai.',
    );

    return { message: 'Pencairan dana selesai' };
  }

  // ── Step Hibah: Pengiriman Sarana ─────────────────────────────────────────

  async uploadBuktiPengiriman(
    pengajuanId: string,
    dto: UploadBuktiPengirimanDto,
    file: Express.Multer.File,
  ) {
    if (!file)
      throw new BadRequestException('File bukti pengiriman wajib diunggah');

    const pengajuan = await this.findDetailOrThrow(pengajuanId);
    this.assertJenisHibah(pengajuan);

    if (pengajuan.surat_persetujuan?.status !== STATUS.SELESAI) {
      throw new BadRequestException(
        'Surat persetujuan belum dikonfirmasi. Pengiriman sarana belum bisa dilakukan.',
      );
    }

    const filePath = this.uploadService.buildFilePath(
      file.destination.replace(process.cwd() + '/', ''),
      file.filename,
    );

    // delete old if re-uploading
    if (pengajuan.pengiriman_sarana?.bukti_pengiriman) {
      this.uploadService.deleteFile(
        pengajuan.pengiriman_sarana.bukti_pengiriman,
      );
    }

    const userId = pengajuan.lembaga_budaya.user_id;

    const pengiriman = await this.prisma.pengiriman_sarana.upsert({
      where: { pengajuan_id: pengajuanId },
      create: {
        pengajuan_id: pengajuanId,
        tanggal_pengiriman: new Date(dto.tanggal_pengiriman),
        bukti_pengiriman: filePath,
        catatan: dto.catatan,
        status: STATUS.SELESAI,
      },
      update: {
        tanggal_pengiriman: new Date(dto.tanggal_pengiriman),
        bukti_pengiriman: filePath,
        catatan: dto.catatan,
        status: STATUS.SELESAI,
      },
    });

    await this.kirimNotifikasiUserDanSuperAdmin(
      userId,
      'Sarana Prasarana Dikirim',
      'Fasilitas hibah telah dikirim oleh Dinas Kebudayaan DIY ke alamat yang terdaftar.',
    );

    return pengiriman;
  }

  // ── Flexible Timeline Status (admin override) ────────────────────────────

  async updateTimelineStatus(
    pengajuanId: string,
    dto: UpdateTimelineStatusDto,
    suratFile?: Express.Multer.File,
  ) {
    const pengajuan = await this.findDetailOrThrow(pengajuanId);
    const isPentas = pengajuan.jenis_fasilitasi_id === 1;
    const now = new Date();

    const targetStatus =
      dto.status === 'COMPLETED'
        ? STATUS.SELESAI
        : dto.status === 'REJECTED' || dto.status === 'REVISION'
          ? STATUS.DITOLAK
          : STATUS.DALAM_PROSES;
    const isRevision = dto.status === 'REVISION';
    const rejectionNote = dto.note?.trim();
    const suratPath =
      targetStatus === STATUS.DITOLAK && suratFile
        ? this.uploadService.replaceFileFromMulter(
            suratFile,
            pengajuan.surat_penolakan_file,
          )
        : undefined;

    if (targetStatus === STATUS.DITOLAK && !rejectionNote) {
      throw new BadRequestException(
        isRevision
          ? 'Catatan revisi wajib diisi'
          : 'Alasan penolakan wajib diisi',
      );
    }

    await this.prisma.$transaction(async (tx) => {
      switch (dto.step) {
        case 'PEMERIKSAAN': {
          await tx.pengajuan.update({
            where: { pengajuan_id: pengajuanId },
            data: {
              status_pemeriksaan:
                targetStatus === STATUS.SELESAI
                  ? STATUS.DISETUJUI
                  : targetStatus,
              status:
                targetStatus === STATUS.DITOLAK && !isRevision
                  ? STATUS.DITOLAK
                  : STATUS.DALAM_PROSES,
              ...(targetStatus === STATUS.DITOLAK
                ? { catatan_pemeriksaan: rejectionNote }
                : {}),
              ...(targetStatus !== STATUS.DITOLAK
                ? { catatan_pemeriksaan: null }
                : {}),
              ...(suratPath ? { surat_penolakan_file: suratPath } : {}),
            },
          });

          await tx.survey_lapangan.deleteMany({
            where: { pengajuan_id: pengajuanId },
          });
          await tx.surat_persetujuan.deleteMany({
            where: { pengajuan_id: pengajuanId },
          });
          await tx.pengiriman_sarana.deleteMany({
            where: { pengajuan_id: pengajuanId },
          });
          await tx.laporan_kegiatan.deleteMany({
            where: { pengajuan_id: pengajuanId },
          });
          await tx.pencairan_dana.deleteMany({
            where: { pengajuan_id: pengajuanId },
          });
          break;
        }

        case 'SURVEY': {
          if (isPentas) {
            throw new BadRequestException(
              'Step survey hanya tersedia untuk Fasilitasi Hibah',
            );
          }

          await tx.pengajuan.update({
            where: { pengajuan_id: pengajuanId },
            data: { status_pemeriksaan: STATUS.DISETUJUI },
          });

          await tx.survey_lapangan.upsert({
            where: { pengajuan_id: pengajuanId },
            create: {
              pengajuan_id: pengajuanId,
              tanggal_survey: now,
              status: targetStatus,
              catatan:
                targetStatus === STATUS.DITOLAK ? rejectionNote : dto.note,
            },
            update: {
              status: targetStatus,
              ...(targetStatus === STATUS.DITOLAK
                ? { catatan: rejectionNote }
                : dto.note
                  ? { catatan: dto.note }
                  : {}),
            },
          });

          await tx.pengajuan.update({
            where: { pengajuan_id: pengajuanId },
            data: {
              status: STATUS.DALAM_PROSES,
              ...(suratPath ? { surat_penolakan_file: suratPath } : {}),
            },
          });

          await tx.surat_persetujuan.deleteMany({
            where: { pengajuan_id: pengajuanId },
          });
          await tx.pengiriman_sarana.deleteMany({
            where: { pengajuan_id: pengajuanId },
          });
          await tx.laporan_kegiatan.deleteMany({
            where: { pengajuan_id: pengajuanId },
          });
          break;
        }

        case 'SURAT_PERSETUJUAN': {
          const surat = await tx.surat_persetujuan.findUnique({
            where: { pengajuan_id: pengajuanId },
          });

          if (!surat) {
            throw new BadRequestException(
              'Surat persetujuan belum diunggah. Unggah surat terlebih dahulu.',
            );
          }

          await tx.surat_persetujuan.update({
            where: { pengajuan_id: pengajuanId },
            data: {
              status: targetStatus,
              catatan:
                targetStatus === STATUS.DITOLAK ? rejectionNote : dto.note,
              tanggal_konfirmasi: targetStatus === STATUS.SELESAI ? now : null,
            },
          });

          await tx.pengajuan.update({
            where: { pengajuan_id: pengajuanId },
            data: {
              status:
                targetStatus === STATUS.DITOLAK && !isRevision
                  ? STATUS.DITOLAK
                  : STATUS.DALAM_PROSES,
              ...(suratPath ? { surat_penolakan_file: suratPath } : {}),
            },
          });

          await tx.pengiriman_sarana.deleteMany({
            where: { pengajuan_id: pengajuanId },
          });
          await tx.laporan_kegiatan.deleteMany({
            where: { pengajuan_id: pengajuanId },
          });
          await tx.pencairan_dana.deleteMany({
            where: { pengajuan_id: pengajuanId },
          });
          break;
        }

        case 'PENGIRIMAN': {
          if (isPentas) {
            throw new BadRequestException(
              'Step pengiriman hanya tersedia untuk Fasilitasi Hibah',
            );
          }

          await tx.pengiriman_sarana.upsert({
            where: { pengajuan_id: pengajuanId },
            create: {
              pengajuan_id: pengajuanId,
              status: targetStatus,
              catatan:
                targetStatus === STATUS.DITOLAK ? rejectionNote : undefined,
            },
            update: {
              status: targetStatus,
              ...(targetStatus === STATUS.DITOLAK
                ? { catatan: rejectionNote }
                : {}),
            },
          });

          await tx.pengajuan.update({
            where: { pengajuan_id: pengajuanId },
            data: {
              status:
                targetStatus === STATUS.DITOLAK && !isRevision
                  ? STATUS.DITOLAK
                  : STATUS.DALAM_PROSES,
              ...(suratPath ? { surat_penolakan_file: suratPath } : {}),
            },
          });

          await tx.laporan_kegiatan.deleteMany({
            where: { pengajuan_id: pengajuanId },
          });
          break;
        }

        case 'PELAPORAN': {
          await tx.laporan_kegiatan.upsert({
            where: { pengajuan_id: pengajuanId },
            create: {
              pengajuan_id: pengajuanId,
              status: targetStatus,
              catatan_admin:
                targetStatus === STATUS.DITOLAK ? rejectionNote : dto.note,
            },
            update: {
              status: targetStatus,
              ...(targetStatus === STATUS.DITOLAK
                ? { catatan_admin: rejectionNote }
                : dto.note
                  ? { catatan_admin: dto.note }
                  : {}),
            },
          });

          if (isPentas) {
            if (targetStatus === STATUS.SELESAI) {
              await tx.pencairan_dana.upsert({
                where: { pengajuan_id: pengajuanId },
                create: {
                  pengajuan_id: pengajuanId,
                  status: STATUS.DALAM_PROSES,
                },
                update: {
                  status: STATUS.DALAM_PROSES,
                },
              });
            } else {
              await tx.pencairan_dana.deleteMany({
                where: { pengajuan_id: pengajuanId },
              });
            }
          }

          await tx.pengajuan.update({
            where: { pengajuan_id: pengajuanId },
            data: {
              status:
                targetStatus === STATUS.DITOLAK && !isRevision
                  ? STATUS.DITOLAK
                  : !isPentas && targetStatus === STATUS.SELESAI
                    ? STATUS.SELESAI
                    : STATUS.DALAM_PROSES,
              ...(suratPath ? { surat_penolakan_file: suratPath } : {}),
            },
          });
          break;
        }

        case 'PENCAIRAN': {
          if (!isPentas) {
            throw new BadRequestException(
              'Step pencairan hanya tersedia untuk Fasilitasi Pentas',
            );
          }

          await tx.pencairan_dana.upsert({
            where: { pengajuan_id: pengajuanId },
            create: {
              pengajuan_id: pengajuanId,
              status: targetStatus,
              catatan:
                targetStatus === STATUS.DITOLAK ? rejectionNote : dto.note,
            },
            update: {
              status: targetStatus,
              ...(targetStatus === STATUS.DITOLAK
                ? { catatan: rejectionNote }
                : dto.note
                  ? { catatan: dto.note }
                  : {}),
            },
          });

          await tx.pengajuan.update({
            where: { pengajuan_id: pengajuanId },
            data: {
              status:
                targetStatus === STATUS.DITOLAK && !isRevision
                  ? STATUS.DITOLAK
                  : targetStatus === STATUS.SELESAI
                    ? STATUS.SELESAI
                    : STATUS.DALAM_PROSES,
              ...(suratPath ? { surat_penolakan_file: suratPath } : {}),
            },
          });
          break;
        }

        default:
          throw new BadRequestException('Step timeline tidak dikenali');
      }
    });

    const timelineTitleMap: Record<UpdateTimelineStatusDto['step'], string> = {
      PEMERIKSAAN: 'Pemeriksaan Pengajuan',
      SURVEY: 'Survey Lapangan',
      SURAT_PERSETUJUAN: 'Surat Persetujuan',
      PENGIRIMAN: 'Pengiriman Sarana',
      PELAPORAN: 'Laporan Kegiatan',
      PENCAIRAN: 'Pencairan Dana',
    };

    const statusLabelMap: Record<UpdateTimelineStatusDto['status'], string> = {
      IN_PROGRESS: 'Dalam Proses',
      COMPLETED: 'Selesai',
      REJECTED: 'Ditolak',
      REVISION: 'Perlu Revisi',
    };

    const stepLabel = timelineTitleMap[dto.step] ?? dto.step;
    const statusLabel = statusLabelMap[dto.status] ?? dto.status;
    const userId = pengajuan.lembaga_budaya.user_id;

    await this.kirimNotifikasiUserDanSuperAdmin(
      userId,
      `${stepLabel} Diperbarui`,
      `${stepLabel} diperbarui menjadi ${statusLabel}.${dto.note ? ` Catatan: ${dto.note}` : ''}`,
    );

    return this.findDetailOrThrow(pengajuanId);
  }

  // ── Private Helpers ───────────────────────────────────────────────────────

  private async findDetailOrThrow(pengajuanId: string) {
    const data = await this.prisma.pengajuan.findUnique({
      where: { pengajuan_id: pengajuanId },
      include: {
        lembaga_budaya: { include: { users: true, sertifikat_nik: true } },
        jenis_fasilitasi: true,
        paket_fasilitasi: true,
        surat_persetujuan: true,
        survey_lapangan: true,
        laporan_kegiatan: true,
        pencairan_dana: true,
        pengiriman_sarana: true,
      },
    });
    if (!data) throw new NotFoundException('Pengajuan tidak ditemukan');
    return data;
  }

  private async hasOneYearPackageUsage(
    lembagaId: string,
    jenisFasilitasiId: number,
    excludePengajuanId: string,
  ) {
    const currentYear = new Date().getFullYear();
    const startOfYear = new Date(`${currentYear}-01-01T00:00:00.000Z`);
    const endOfYear = new Date(`${currentYear + 1}-01-01T00:00:00.000Z`);

    const existing = await this.prisma.pengajuan.findFirst({
      where: {
        pengajuan_id: { not: excludePengajuanId },
        lembaga_id: lembagaId,
        jenis_fasilitasi_id: jenisFasilitasiId,
        tanggal_pengajuan: { gte: startOfYear, lt: endOfYear },
        status: { notIn: [STATUS.DITOLAK] },
        paket_fasilitasi: { frekuensi_pengajuan: 'SEKALI_SETAHUN' },
      },
      select: { pengajuan_id: true },
    });

    return Boolean(existing);
  }

  private assertPemeriksaanDisetujui(
    pengajuan: Awaited<ReturnType<AdminPengajuanService['findDetailOrThrow']>>,
  ) {
    if (pengajuan.status_pemeriksaan !== STATUS.DISETUJUI) {
      throw new BadRequestException(
        'Pemeriksaan data belum disetujui. Tahap ini belum bisa dilanjutkan.',
      );
    }
  }

  private assertJenisPentas(
    pengajuan: Awaited<ReturnType<AdminPengajuanService['findDetailOrThrow']>>,
  ) {
    if (pengajuan.jenis_fasilitasi_id !== 1) {
      throw new BadRequestException(
        'Aksi ini hanya berlaku untuk Fasilitasi Pentas',
      );
    }
  }

  private assertJenisHibah(
    pengajuan: Awaited<ReturnType<AdminPengajuanService['findDetailOrThrow']>>,
  ) {
    if (pengajuan.jenis_fasilitasi_id !== 2) {
      throw new BadRequestException(
        'Aksi ini hanya berlaku untuk Fasilitasi Hibah',
      );
    }
  }

  private async kirimNotifikasiUserDanSuperAdmin(
    userId: string,
    judulUser: string,
    pesanUser: string,
  ) {
    return this.notifikasiService.kirim(userId, judulUser, pesanUser);
  }
}
