import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Response } from 'express';
import {
  PENGAJUAN_INCLUDE_ADMIN_DETAIL,
  PENGAJUAN_INCLUDE_ADMIN_LIST,
} from '../../../common/constants/pengajuan-include.constants';
import { STATUS } from '../../../common/constants/status.constants';
import { PrismaService } from '../../../prisma/prisma.service';
import { AnalyticsService } from '../../../analytics/analytics.service';
import { FilterPengajuanDto } from '../dto/admin-pengajuan.dto';

@Injectable()
export class AdminPengajuanQueryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly analyticsService: AnalyticsService,
  ) {}

  async getDashboard(filter: FilterPengajuanDto) {
    const where = this.buildWhere(filter);

    const startDate = filter.start_date
      ? new Date(`${filter.start_date}T00:00:00.000Z`)
      : undefined;
    const endDate = filter.end_date
      ? new Date(`${filter.end_date}T23:59:59.999Z`)
      : undefined;

    const [
      total_pengajuan,
      dalam_proses,
      perlu_tindakan,
      selesai,
      ditolak,
      jumlah_nik_terdaftar,
      jumlah_kunjungan_web,
      daftar_terbaru,
    ] = await Promise.all([
      this.prisma.pengajuan.count({ where }),
      this.prisma.pengajuan.count({
        where: { ...where, status: STATUS.DALAM_PROSES },
      }),
      this.prisma.pengajuan.count({
        where: {
          ...where,
          status: STATUS.DALAM_PROSES,
          OR: [
            { status_pemeriksaan: STATUS.DALAM_PROSES },
            {
              jenis_fasilitasi_id: 2,
              status_pemeriksaan: { in: [STATUS.DISETUJUI, STATUS.SELESAI] },
              survey_lapangan: { is: null },
            },
            { survey_lapangan: { is: { status: STATUS.DALAM_PROSES } } },
            {
              jenis_fasilitasi_id: 1,
              status_pemeriksaan: { in: [STATUS.DISETUJUI, STATUS.SELESAI] },
              surat_persetujuan: { is: null },
            },
            {
              jenis_fasilitasi_id: 2,
              survey_lapangan: { is: { status: STATUS.SELESAI } },
              surat_persetujuan: { is: null },
            },
            { surat_persetujuan: { is: { status: STATUS.DALAM_PROSES } } },
            {
              jenis_fasilitasi_id: 2,
              surat_persetujuan: { is: { status: STATUS.SELESAI } },
              pengiriman_sarana: { is: null },
            },
            { pengiriman_sarana: { is: { status: STATUS.DALAM_PROSES } } },
            { laporan_kegiatan: { is: { status: STATUS.DALAM_PROSES } } },
            {
              jenis_fasilitasi_id: 1,
              laporan_kegiatan: { is: { status: STATUS.DISETUJUI } },
              pencairan_dana: { is: null },
            },
            {
              jenis_fasilitasi_id: 1,
              pencairan_dana: {
                is: {
                  bukti_transfer: null,
                  OR: [
                    { tanggal_pencairan: { not: null } },
                    { total_dana: { not: null } },
                  ],
                },
              },
            },
            {
              jenis_fasilitasi_id: 1,
              pencairan_dana: { is: { status: { not: STATUS.SELESAI } } },
            },
            { pencairan_dana: { is: { status: STATUS.DALAM_PROSES } } },
          ],
        },
      }),
      this.prisma.pengajuan.count({
        where: { ...where, status: STATUS.SELESAI },
      }),
      this.prisma.pengajuan.count({
        where: { ...where, status: STATUS.DITOLAK },
      }),
      // Jumlah Lembaga Budaya yang sudah terverifikasi email
      this.prisma.lembaga_budaya.count({
        where: { status_verifikasi: 'VERIFIED' },
      }),
      // Jumlah kunjungan web dari tabel web_visits
      this.analyticsService.countVisits(startDate, endDate),
      this.prisma.pengajuan.findMany({
        where,
        select: {
          pengajuan_id: true,
          judul_kegiatan: true,
          tanggal_pengajuan: true,
          status: true,
          status_pemeriksaan: true,
          lembaga_budaya: { select: { nama_lembaga: true } },
          jenis_fasilitasi: { select: { nama: true } },
        },
        orderBy: { tanggal_pengajuan: 'desc' },
        take: 10,
      }),
    ]);

    return {
      statistik: {
        jumlah_nik_terdaftar,
        jumlah_kunjungan_web,
        total_pengajuan,
        dalam_proses,
        perlu_tindakan,
        selesai,
        ditolak,
      },
      daftar_terbaru,
    };
  }

  async findAll(filter: FilterPengajuanDto) {
    const where = this.buildWhere(filter);
    const orderBy = this.buildOrderBy(filter);
    const limit = filter.limit ?? 10;
    const page = filter.page ?? 1;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.pengajuan.findMany({
        where,
        include: PENGAJUAN_INCLUDE_ADMIN_LIST,
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.pengajuan.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        total_pages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Statistik per paket fasilitasi:
   * - Total disetujui (SELESAI) dan ditolak (DITOLAK) per jenis fasilitasi
   * - Breakdown jumlah yang disetujui per paket
   */
  async getStatistikPaket(filter: FilterPengajuanDto = {}) {
    const jenisFasilitasiId = filter.jenis_fasilitasi_id
      ? Number(filter.jenis_fasilitasi_id)
      : undefined;
    const startDate = filter.start_date
      ? new Date(`${filter.start_date}T00:00:00.000Z`)
      : undefined;
    const endDate = filter.end_date
      ? new Date(`${filter.end_date}T23:59:59.999Z`)
      : undefined;
    const tanggalPengajuanFilter =
      startDate || endDate
        ? {
            ...(startDate && { gte: startDate }),
            ...(endDate && { lte: endDate }),
          }
        : undefined;
    const whereBase: Prisma.pengajuanWhereInput = {
      ...(jenisFasilitasiId && {
        jenis_fasilitasi_id: jenisFasilitasiId,
      }),
      ...(tanggalPengajuanFilter && {
        tanggal_pengajuan: tanggalPengajuanFilter,
      }),
    };

    const paketWhere: Prisma.paket_fasilitasiWhereInput = {
      ...(jenisFasilitasiId && { jenis_fasilitasi_id: jenisFasilitasiId }),
    };

    if (startDate || endDate) {
      if (endDate) paketWhere.created_at = { lte: endDate };
      if (startDate) {
        paketWhere.OR = [
          { deleted_at: null },
          { deleted_at: { gte: startDate } },
        ];
      }
    } else {
      paketWhere.deleted_at = null;
    }

    const [disetujui, ditolak, perPaket] = await Promise.all([
      this.prisma.pengajuan.count({
        where: { ...whereBase, status: STATUS.SELESAI },
      }),
      this.prisma.pengajuan.count({
        where: { ...whereBase, status: STATUS.DITOLAK },
      }),
      this.prisma.pengajuan.groupBy({
        by: ['paket_id'],
        where: {
          ...whereBase,
          status: STATUS.SELESAI,
          paket_id: { not: null },
        },
        _count: { paket_id: true },
      }),
    ]);

    const paketList = await this.prisma.paket_fasilitasi.findMany({
      where: paketWhere,
      select: {
        paket_id: true,
        nama_paket: true,
        jenis_fasilitasi_id: true,
        created_at: true,
        deleted_at: true,
        jenis_fasilitasi: { select: { nama: true } },
      },
      orderBy: { nama_paket: 'asc' },
    });

    const countMap = new Map(
      perPaket.map((item) => [item.paket_id, item._count.paket_id]),
    );

    const breakdown_per_paket = paketList.map((paket) => {
      return {
        paket_id: paket.paket_id,
        nama_paket: paket.nama_paket,
        jenis_fasilitasi: paket.jenis_fasilitasi?.nama ?? 'Unknown',
        jumlah_disetujui: countMap.get(paket.paket_id) ?? 0,
        created_at: paket.created_at.toISOString(),
        deleted_at: paket.deleted_at?.toISOString() ?? null,
      };
    });

    return {
      total_disetujui: disetujui,
      total_ditolak: ditolak,
      breakdown_per_paket,
    };
  }

  /**
   * Export riwayat pengajuan ke format CSV.
   * Gunakan dengan @Res() di controller dan set header Content-Disposition.
   */
  async exportCsv(filter: FilterPengajuanDto, res: Response) {
    const where = this.buildWhere(filter);

    const rows = await this.prisma.pengajuan.findMany({
      where,
      include: {
        lembaga_budaya: { select: { nama_lembaga: true, nik_lembaga: true } },
        jenis_fasilitasi: { select: { nama: true } },
        paket_fasilitasi: { select: { nama_paket: true } },
      },
      orderBy: { tanggal_pengajuan: 'desc' },
    });

    const header = [
      'No',
      'Tanggal Pengajuan',
      'Nama Lembaga',
      'NIK Lembaga',
      'Jenis Fasilitasi',
      'Paket Fasilitasi',
      'Judul Kegiatan',
      'Status',
      'Status Pemeriksaan',
    ].join(',');

    const csvRows = rows.map((r, i) =>
      [
        i + 1,
        new Date(r.tanggal_pengajuan).toLocaleDateString('id-ID'),
        `"${r.lembaga_budaya?.nama_lembaga ?? ''}"`,
        r.lembaga_budaya?.nik_lembaga ?? '',
        `"${r.jenis_fasilitasi?.nama ?? ''}"`,
        `"${r.paket_fasilitasi?.nama_paket ?? '-'}"`,
        `"${r.judul_kegiatan ?? '-'}"`,
        r.status,
        r.status_pemeriksaan,
      ].join(','),
    );

    const csv = [header, ...csvRows].join('\n');

    const fileName = `riwayat_fasilitasi_${new Date().toISOString().slice(0, 10)}.csv`;
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.send('\uFEFF' + csv); // BOM untuk Excel agar UTF-8 terbaca dengan benar
  }

  async findDetail(pengajuanId: string) {
    const data = await this.findDetailOrThrow(pengajuanId);
    return data;
  }

  async findDetailOrThrow(pengajuanId: string) {
    const data = await this.prisma.pengajuan.findUnique({
      where: { pengajuan_id: pengajuanId },
      include: PENGAJUAN_INCLUDE_ADMIN_DETAIL,
    });

    if (!data) throw new NotFoundException('Pengajuan tidak ditemukan');
    return data;
  }

  private buildWhere(filter: FilterPengajuanDto): Prisma.pengajuanWhereInput {
    const search = filter.search?.trim();
    const startDate = filter.start_date
      ? new Date(`${filter.start_date}T00:00:00.000Z`)
      : undefined;
    const endDate = filter.end_date
      ? new Date(`${filter.end_date}T23:59:59.999Z`)
      : undefined;

    const tanggalPengajuanFilter =
      startDate || endDate
        ? {
            ...(startDate && { gte: startDate }),
            ...(endDate && { lte: endDate }),
          }
        : undefined;

    return {
      ...(filter.status && { status: filter.status }),
      ...(filter.jenis_fasilitasi_id && {
        jenis_fasilitasi_id: Number(filter.jenis_fasilitasi_id),
      }),
      ...(tanggalPengajuanFilter && {
        tanggal_pengajuan: tanggalPengajuanFilter,
      }),
      ...(search && {
        OR: [
          { judul_kegiatan: { contains: search, mode: 'insensitive' } },
          {
            lembaga_budaya: {
              nama_lembaga: { contains: search, mode: 'insensitive' },
            },
          },
        ],
      }),
    };
  }

  private buildOrderBy(
    filter: FilterPengajuanDto,
  ): Prisma.pengajuanOrderByWithRelationInput {
    const sortOrder: Prisma.SortOrder = filter.sort_order ?? 'desc';

    if (filter.sort_by === 'nama_lembaga') {
      return {
        lembaga_budaya: {
          nama_lembaga: sortOrder,
        },
      };
    }

    if (filter.sort_by === 'status') {
      return { status: sortOrder };
    }

    return { tanggal_pengajuan: sortOrder };
  }
}
