import { BadRequestException } from '@nestjs/common';
import { STATUS } from '../../common/constants/status.constants';
import { AdminPengajuanService } from './admin-pengajuan.service';

describe('AdminPengajuanService status flow', () => {
  const pengajuanId = 'pengajuan-1';
  type PengajuanUpdateArg = {
    data: Record<string, unknown>;
    where: Record<string, unknown>;
  };
  type LaporanUpsertArg = {
    create: Record<string, unknown>;
    update: Record<string, unknown>;
  };
  type SuratUpdateArg = {
    data: Record<string, unknown>;
    where: Record<string, unknown>;
  };
  type MockedSingleArgFn<TArg> = jest.MockedFunction<(args: TArg) => unknown>;

  function createPengajuan(overrides: Record<string, unknown> = {}) {
    return {
      pengajuan_id: pengajuanId,
      jenis_fasilitasi_id: 1,
      status: STATUS.DALAM_PROSES,
      status_pemeriksaan: STATUS.DALAM_PROSES,
      lembaga_budaya: { user_id: 'user-1' },
      laporan_kegiatan: {
        status: STATUS.DALAM_PROSES,
        file_laporan: 'uploads/laporan/laporan.pdf',
      },
      ...overrides,
    };
  }

  function createService(pengajuan = createPengajuan()) {
    const tx = {
      pengajuan: {
        update: jest.fn(),
      },
      survey_lapangan: {
        deleteMany: jest.fn(),
        upsert: jest.fn(),
      },
      surat_persetujuan: {
        deleteMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      pengiriman_sarana: {
        deleteMany: jest.fn(),
        upsert: jest.fn(),
      },
      laporan_kegiatan: {
        deleteMany: jest.fn(),
        update: jest.fn(),
        upsert: jest.fn(),
      },
      pencairan_dana: {
        deleteMany: jest.fn(),
        upsert: jest.fn(),
      },
    };

    const prisma = {
      pengajuan: {
        findUnique: jest.fn().mockResolvedValue(pengajuan),
        update: jest.fn().mockResolvedValue(pengajuan),
      },
      laporan_kegiatan: {
        update: jest.fn(),
      },
      $transaction: jest.fn((callback: (transaction: typeof tx) => unknown) =>
        Promise.resolve(callback(tx)),
      ),
    };

    const uploadService = {
      buildFilePath: jest.fn(),
      replaceFileFromMulter: jest
        .fn()
        .mockReturnValue('uploads/penolakan/surat-revisi.pdf'),
    };

    const notifikasiService = {
      kirim: jest.fn(),
    };

    const service = new AdminPengajuanService(
      prisma as never,
      uploadService as never,
      notifikasiService as never,
      {} as never,
    );

    return { service, prisma, tx, notifikasiService };
  }

  it('stops the flow when using tolakPemeriksaan', async () => {
    const { service, prisma } = createService();

    await service.tolakPemeriksaan(pengajuanId, {
      catatan_pemeriksaan: 'Lengkapi proposal',
    });

    expect(prisma.pengajuan.update).toHaveBeenCalledTimes(1);
    const pengajuanUpdateMock = prisma.pengajuan
      .update as MockedSingleArgFn<PengajuanUpdateArg>;
    const pemeriksaanUpdateCall = pengajuanUpdateMock.mock.calls[0][0];
    expect(pemeriksaanUpdateCall.where).toEqual({ pengajuan_id: pengajuanId });
    expect(pemeriksaanUpdateCall.data.status_pemeriksaan).toBe(STATUS.DITOLAK);
    expect(pemeriksaanUpdateCall.data.status).toBe(STATUS.DITOLAK);
    expect(pemeriksaanUpdateCall.data.catatan_pemeriksaan).toBe(
      'Lengkapi proposal',
    );
  });

  it('preserves existing Hibah package when approval does not send paket_id', async () => {
    const { service, prisma } = createService(
      createPengajuan({
        jenis_fasilitasi_id: 2,
        paket_id: 'hibah-package-1',
      }),
    );

    await service.setujuiPemeriksaan(pengajuanId, {
      catatan: 'Data hibah lengkap',
    });

    const pengajuanUpdateMock = prisma.pengajuan
      .update as MockedSingleArgFn<PengajuanUpdateArg>;
    const pemeriksaanUpdateCall = pengajuanUpdateMock.mock.calls[0][0];
    expect(pemeriksaanUpdateCall.data).toMatchObject({
      status_pemeriksaan: STATUS.DISETUJUI,
      catatan_pemeriksaan: 'Data hibah lengkap',
    });
    expect(pemeriksaanUpdateCall.data).not.toHaveProperty('paket_id');
  });

  it('stops the flow when flexible timeline rejects pelaporan', async () => {
    const { service, tx, notifikasiService } = createService();

    await service.updateTimelineStatus(pengajuanId, {
      step: 'PELAPORAN',
      status: 'REJECTED',
      note: 'Laporan tidak sesuai dokumentasi',
    });

    expect(tx.laporan_kegiatan.upsert).toHaveBeenCalledTimes(1);
    const laporanUpsertMock = tx.laporan_kegiatan
      .upsert as MockedSingleArgFn<LaporanUpsertArg>;
    const laporanUpsertCall = laporanUpsertMock.mock.calls[0][0];
    expect(laporanUpsertCall.create.status).toBe(STATUS.DITOLAK);
    expect(laporanUpsertCall.create.catatan_admin).toBe(
      'Laporan tidak sesuai dokumentasi',
    );
    expect(laporanUpsertCall.update.status).toBe(STATUS.DITOLAK);
    expect(laporanUpsertCall.update.catatan_admin).toBe(
      'Laporan tidak sesuai dokumentasi',
    );

    expect(tx.pengajuan.update).toHaveBeenCalledTimes(1);
    const txPengajuanUpdateMock = tx.pengajuan
      .update as MockedSingleArgFn<PengajuanUpdateArg>;
    const pengajuanUpdateCall = txPengajuanUpdateMock.mock.calls[0][0];
    expect(pengajuanUpdateCall.where).toEqual({ pengajuan_id: pengajuanId });
    expect(pengajuanUpdateCall.data).toEqual({ status: STATUS.DITOLAK });

    expect(notifikasiService.kirim).toHaveBeenCalledWith(
      'user-1',
      'Laporan Kegiatan Diperbarui',
      expect.stringContaining('Ditolak'),
    );
    expect(notifikasiService.kirim).toHaveBeenCalledWith(
      'user-1',
      'Laporan Kegiatan Diperbarui',
      expect.stringContaining('Laporan tidak sesuai dokumentasi'),
    );
  });

  it('keeps the flow revisable when flexible timeline requests pelaporan revision', async () => {
    const { service, tx, notifikasiService } = createService();

    await service.updateTimelineStatus(pengajuanId, {
      step: 'PELAPORAN',
      status: 'REVISION',
      note: 'Laporan perlu diperbaiki',
    });

    expect(tx.laporan_kegiatan.upsert).toHaveBeenCalledTimes(1);
    const laporanUpsertMock = tx.laporan_kegiatan
      .upsert as MockedSingleArgFn<LaporanUpsertArg>;
    const laporanUpsertCall = laporanUpsertMock.mock.calls[0][0];
    expect(laporanUpsertCall.create.status).toBe(STATUS.DITOLAK);
    expect(laporanUpsertCall.create.catatan_admin).toBe(
      'Laporan perlu diperbaiki',
    );
    expect(laporanUpsertCall.update.status).toBe(STATUS.DITOLAK);
    expect(laporanUpsertCall.update.catatan_admin).toBe(
      'Laporan perlu diperbaiki',
    );

    expect(tx.pengajuan.update).toHaveBeenCalledTimes(1);
    const txPengajuanUpdateMock = tx.pengajuan
      .update as MockedSingleArgFn<PengajuanUpdateArg>;
    const pengajuanUpdateCall = txPengajuanUpdateMock.mock.calls[0][0];
    expect(pengajuanUpdateCall.where).toEqual({ pengajuan_id: pengajuanId });
    expect(pengajuanUpdateCall.data).toEqual({ status: STATUS.DALAM_PROSES });

    expect(notifikasiService.kirim).toHaveBeenCalledWith(
      'user-1',
      'Laporan Kegiatan Diperbarui',
      expect.stringContaining('Perlu Revisi'),
    );
    expect(notifikasiService.kirim).toHaveBeenCalledWith(
      'user-1',
      'Laporan Kegiatan Diperbarui',
      expect.stringContaining('Laporan perlu diperbaiki'),
    );
  });

  it('stores rejection attachment when flexible timeline requests revision with file', async () => {
    const { service, tx } = createService();
    const file = { filename: 'surat-revisi.pdf' } as Express.Multer.File;

    await service.updateTimelineStatus(
      pengajuanId,
      {
        step: 'PELAPORAN',
        status: 'REVISION',
        note: 'Laporan perlu diperbaiki',
      },
      file,
    );

    const txPengajuanUpdateMock = tx.pengajuan
      .update as MockedSingleArgFn<PengajuanUpdateArg>;
    const pengajuanUpdateCall = txPengajuanUpdateMock.mock.calls[0][0];
    expect(pengajuanUpdateCall.data).toEqual({
      status: STATUS.DALAM_PROSES,
      surat_penolakan_file: 'uploads/penolakan/surat-revisi.pdf',
    });
  });

  it('stops the flow when using tolakLaporan', async () => {
    const { service, tx } = createService();

    await service.tolakLaporan(pengajuanId, {
      catatan_admin: 'Laporan tidak sesuai dokumentasi',
    });

    expect(tx.laporan_kegiatan.update).toHaveBeenCalledTimes(1);
    const laporanUpdateMock = tx.laporan_kegiatan
      .update as MockedSingleArgFn<PengajuanUpdateArg>;
    const laporanUpdateCall = laporanUpdateMock.mock.calls[0][0];
    expect(laporanUpdateCall.where).toEqual({ pengajuan_id: pengajuanId });
    expect(laporanUpdateCall.data.status).toBe(STATUS.DITOLAK);
    expect(laporanUpdateCall.data.catatan_admin).toBe(
      'Laporan tidak sesuai dokumentasi',
    );

    expect(tx.pengajuan.update).toHaveBeenCalledTimes(1);
    const pengajuanUpdateMock = tx.pengajuan
      .update as MockedSingleArgFn<PengajuanUpdateArg>;
    const pengajuanUpdateCall = pengajuanUpdateMock.mock.calls[0][0];
    expect(pengajuanUpdateCall.where).toEqual({ pengajuan_id: pengajuanId });
    expect(pengajuanUpdateCall.data).toEqual({ status: STATUS.DITOLAK });
  });

  it('stops the flow when flexible timeline rejects surat persetujuan', async () => {
    const { service, tx } = createService(
      createPengajuan({
        surat_persetujuan: {
          status: STATUS.DALAM_PROSES,
          file_path: 'uploads/surat/surat.pdf',
        },
      }),
    );
    tx.surat_persetujuan.findUnique.mockResolvedValue({
      status: STATUS.DALAM_PROSES,
      file_path: 'uploads/surat/surat.pdf',
    });

    await service.updateTimelineStatus(pengajuanId, {
      step: 'SURAT_PERSETUJUAN',
      status: 'REJECTED',
      note: 'Surat tidak jadi diterbitkan',
    });

    expect(tx.surat_persetujuan.update).toHaveBeenCalledTimes(1);
    const suratUpdateMock = tx.surat_persetujuan
      .update as MockedSingleArgFn<SuratUpdateArg>;
    const suratUpdateCall = suratUpdateMock.mock.calls[0][0];
    expect(suratUpdateCall.where).toEqual({ pengajuan_id: pengajuanId });
    expect(suratUpdateCall.data.status).toBe(STATUS.DITOLAK);
    expect(suratUpdateCall.data.catatan).toBe('Surat tidak jadi diterbitkan');
    expect(suratUpdateCall.data.tanggal_konfirmasi).toBeNull();

    expect(tx.pengajuan.update).toHaveBeenCalledTimes(1);
    const pengajuanUpdateMock = tx.pengajuan
      .update as MockedSingleArgFn<PengajuanUpdateArg>;
    const pengajuanUpdateCall = pengajuanUpdateMock.mock.calls[0][0];
    expect(pengajuanUpdateCall.data).toEqual({ status: STATUS.DITOLAK });
    expect(tx.pengiriman_sarana.deleteMany).toHaveBeenCalledWith({
      where: { pengajuan_id: pengajuanId },
    });
    expect(tx.laporan_kegiatan.deleteMany).toHaveBeenCalledWith({
      where: { pengajuan_id: pengajuanId },
    });
    expect(tx.pencairan_dana.deleteMany).toHaveBeenCalledWith({
      where: { pengajuan_id: pengajuanId },
    });
  });

  it('requires a reason for terminal rejection from flexible timeline', async () => {
    const { service } = createService();

    await expect(
      service.updateTimelineStatus(pengajuanId, {
        step: 'PELAPORAN',
        status: 'REJECTED',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
