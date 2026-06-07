import { AdminPengajuanQueryService } from './admin-pengajuan-query.service';

describe('AdminPengajuanQueryService getStatistikPaket', () => {
  it('filters package breakdown by package lifecycle and submission date range', async () => {
    const prisma = {
      pengajuan: {
        count: jest.fn().mockResolvedValueOnce(3).mockResolvedValueOnce(1),
        groupBy: jest.fn().mockResolvedValue([
          { paket_id: 'paket-a', _count: { paket_id: 2 } },
          { paket_id: 'paket-e', _count: { paket_id: 1 } },
        ]),
      },
      paket_fasilitasi: {
        findMany: jest.fn().mockResolvedValue([
          {
            paket_id: 'paket-a',
            nama_paket: 'Paket A',
            jenis_fasilitasi_id: 1,
            created_at: new Date('2026-01-01T00:00:00.000Z'),
            deleted_at: null,
            jenis_fasilitasi: { nama: 'Fasilitasi Pentas' },
          },
          {
            paket_id: 'paket-e',
            nama_paket: 'Paket E',
            jenis_fasilitasi_id: 1,
            created_at: new Date('2026-05-15T00:00:00.000Z'),
            deleted_at: null,
            jenis_fasilitasi: { nama: 'Fasilitasi Pentas' },
          },
          {
            paket_id: 'paket-lama',
            nama_paket: 'Paket Lama',
            jenis_fasilitasi_id: 1,
            created_at: new Date('2026-03-01T00:00:00.000Z'),
            deleted_at: new Date('2026-05-10T00:00:00.000Z'),
            jenis_fasilitasi: { nama: 'Fasilitasi Pentas' },
          },
        ]),
      },
    };
    const service = new AdminPengajuanQueryService(
      prisma as never,
      {} as never,
    );

    await expect(
      service.getStatistikPaket({
        jenis_fasilitasi_id: 1,
        start_date: '2026-05-01',
        end_date: '2026-05-31',
      }),
    ).resolves.toEqual({
      total_disetujui: 3,
      total_ditolak: 1,
      breakdown_per_paket: [
        {
          paket_id: 'paket-a',
          nama_paket: 'Paket A',
          jenis_fasilitasi: 'Fasilitasi Pentas',
          jumlah_disetujui: 2,
          created_at: '2026-01-01T00:00:00.000Z',
          deleted_at: null,
        },
        {
          paket_id: 'paket-e',
          nama_paket: 'Paket E',
          jenis_fasilitasi: 'Fasilitasi Pentas',
          jumlah_disetujui: 1,
          created_at: '2026-05-15T00:00:00.000Z',
          deleted_at: null,
        },
        {
          paket_id: 'paket-lama',
          nama_paket: 'Paket Lama',
          jenis_fasilitasi: 'Fasilitasi Pentas',
          jumlah_disetujui: 0,
          created_at: '2026-03-01T00:00:00.000Z',
          deleted_at: '2026-05-10T00:00:00.000Z',
        },
      ],
    });

    expect(prisma.pengajuan.groupBy).toHaveBeenCalledWith({
      by: ['paket_id'],
      where: {
        jenis_fasilitasi_id: 1,
        status: 'SELESAI',
        paket_id: { not: null },
        tanggal_pengajuan: {
          gte: new Date('2026-05-01T00:00:00.000Z'),
          lte: new Date('2026-05-31T23:59:59.999Z'),
        },
      },
      _count: { paket_id: true },
    });
    expect(prisma.paket_fasilitasi.findMany).toHaveBeenCalledWith({
      where: {
        jenis_fasilitasi_id: 1,
        created_at: { lte: new Date('2026-05-31T23:59:59.999Z') },
        OR: [
          { deleted_at: null },
          { deleted_at: { gte: new Date('2026-05-01T00:00:00.000Z') } },
        ],
      },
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
  });
});
