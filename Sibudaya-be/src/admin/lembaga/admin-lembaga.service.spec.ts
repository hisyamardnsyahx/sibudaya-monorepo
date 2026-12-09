import { AdminLembagaService } from './admin-lembaga.service';
import { ForbiddenException } from '@nestjs/common';

describe('AdminLembagaService', () => {
  type MockAdminLembagaPrisma = {
    lembaga_budaya: {
      findUnique: jest.Mock;
      findFirst: jest.Mock;
      update: jest.Mock;
    };
    sertifikat_nik: {
      updateMany: jest.Mock;
    };
    users: {
      findUnique: jest.Mock;
      update: jest.Mock;
    };
    kepala_lembaga: {
      update: jest.Mock;
    };
    $transaction: jest.Mock;
  };

  it('marks lembaga inactive when email is not verified even if NIK is still valid', async () => {
    const prisma = {
      lembaga_budaya: {
        findMany: jest.fn().mockResolvedValue([
          {
            lembaga_id: 'lembaga-1',
            user_id: 'user-1',
            nama_lembaga: 'Lembaga A',
            nik_lembaga: 'NIK-1',
            alamat: 'Alamat',
            masa_berlaku_sampai: new Date('2099-12-31'),
            users: { is_email_verified: false },
            _count: { pengajuan: 0 },
          },
        ]),
      },
    };
    const service = new AdminLembagaService(prisma as never, {} as never);

    await expect(service.findAllLembaga()).resolves.toEqual([
      expect.objectContaining({ status: 'Non-Aktif' }),
    ]);
  });

  it('verifies that findAllLembaga() returns enriched properties like kecamatan, provinsi, kabupaten_kota, kelurahan_desa, kode_pos, no_hp, email, etc.', async () => {
    const mockDate = new Date('2099-12-31');
    const prisma = {
      lembaga_budaya: {
        findMany: jest.fn().mockResolvedValue([
          {
            lembaga_id: 'lembaga-1',
            user_id: 'user-1',
            nama_lembaga: 'Lembaga A',
            nik_lembaga: 'NIK-1',
            jenis_kesenian: 'Seni Musik',
            alamat: 'Jl. Merdeka No. 1',
            provinsi: 'Jawa Barat',
            kabupaten_kota: 'Bandung',
            kecamatan: 'Coblong',
            kelurahan_desa: 'Dago',
            kode_pos: '40135',
            no_hp: '081234567890',
            email: 'lembaga@example.com',
            nomor_rekening: '123456789',
            nama_bank: 'Bank Mandiri',
            nama_pemegang_rekening: 'Lembaga A Pemegang',
            masa_berlaku_sampai: mockDate,
            status_verifikasi: 'DISETUJUI',
            catatan_verifikasi: 'Dokumen lengkap',
            users: { is_email_verified: true },
            _count: { pengajuan: 5 },
          },
        ]),
      },
    };
    const service = new AdminLembagaService(prisma as never, {} as never);

    const result = await service.findAllLembaga();
    expect(result).toEqual([
      {
        lembaga_id: 'lembaga-1',
        user_id: 'user-1',
        nama_lembaga: 'Lembaga A',
        nik_lembaga: 'NIK-1',
        jenis_lembaga: 'Seni Musik',
        alamat: 'Jl. Merdeka No. 1',
        provinsi: 'Jawa Barat',
        kabupaten_kota: 'Bandung',
        kecamatan: 'Coblong',
        kelurahan_desa: 'Dago',
        kode_pos: '40135',
        no_hp: '081234567890',
        email: 'lembaga@example.com',
        nomor_rekening: '123456789',
        nama_bank: 'Bank Mandiri',
        nama_pemegang_rekening: 'Lembaga A Pemegang',
        masa_berlaku_sampai: mockDate,
        status_verifikasi: 'DISETUJUI',
        catatan_verifikasi: 'Dokumen lengkap',
        total_pengajuan: 5,
        status: 'Aktif',
      },
    ]);
  });

  it('marks lembaga active only when email is verified and NIK is still valid', async () => {
    const prisma = {
      lembaga_budaya: {
        findMany: jest.fn().mockResolvedValue([
          {
            lembaga_id: 'lembaga-1',
            user_id: 'user-1',
            nama_lembaga: 'Lembaga A',
            nik_lembaga: 'NIK-1',
            alamat: 'Alamat',
            masa_berlaku_sampai: new Date('2099-12-31'),
            users: { is_email_verified: true },
            _count: { pengajuan: 0 },
          },
        ]),
      },
    };
    const service = new AdminLembagaService(prisma as never, {} as never);

    await expect(service.findAllLembaga()).resolves.toEqual([
      expect.objectContaining({ status: 'Aktif' }),
    ]);
  });

  it('returns jenis lembaga from registered lembaga data in admin list', async () => {
    const prisma = {
      lembaga_budaya: {
        findMany: jest.fn().mockResolvedValue([
          {
            lembaga_id: 'lembaga-1',
            user_id: 'user-1',
            nama_lembaga: 'Sanggar A',
            nik_lembaga: 'NIK-1',
            jenis_kesenian: 'Sanggar',
            alamat: 'Alamat',
            masa_berlaku_sampai: new Date('2099-12-31'),
            users: { is_email_verified: true },
            _count: { pengajuan: 0 },
          },
        ]),
      },
    };
    const service = new AdminLembagaService(prisma as never, {} as never);

    await expect(service.findAllLembaga()).resolves.toEqual([
      expect.objectContaining({ jenis_lembaga: 'Sanggar' }),
    ]);
  });

  it('stores admin document uploads in routable category folders', async () => {
    const lembaga = {
      lembaga_id: 'lembaga-1',
      user_id: 'user-1',
      email: 'old@example.com',
      nik_lembaga: 'NIK-1',
      kepala_lembaga: {
        kepala_id: 'kepala-1',
      },
      users: {},
    };
    const prisma: MockAdminLembagaPrisma = {
      lembaga_budaya: {
        findUnique: jest.fn().mockResolvedValue(lembaga),
        findFirst: jest.fn().mockResolvedValue(null),
        update: jest.fn().mockResolvedValue(lembaga),
      },
      users: {
        findUnique: jest.fn().mockResolvedValue(null),
        update: jest.fn(),
      },
      sertifikat_nik: {
        updateMany: jest.fn(),
      },
      kepala_lembaga: {
        update: jest.fn(),
      },
      $transaction: jest.fn(
        (callback: (transaction: typeof prisma) => unknown) =>
          Promise.resolve(callback(prisma)),
      ),
    };
    const uploadService = {
      moveMulterFileToFolder: jest
        .fn()
        .mockReturnValueOnce('uploads/sertifikat/sertifikat.pdf')
        .mockReturnValueOnce('uploads/ktp/ktp.pdf'),
    };
    const service = new AdminLembagaService(
      prisma as never,
      uploadService as never,
    );

    await service.updateLembagaInfo(
      'lembaga-1',
      {
        masa_berlaku_sampai: '2026-12-31',
      },
      {
        sertifikat_file: [
          { filename: 'sertifikat.pdf' } as Express.Multer.File,
        ],
        file_ktp: [{ filename: 'ktp.pdf' } as Express.Multer.File],
      },
    );

    expect(uploadService.moveMulterFileToFolder).toHaveBeenCalledWith(
      { filename: 'sertifikat.pdf' },
      'uploads/sertifikat',
    );
    expect(uploadService.moveMulterFileToFolder).toHaveBeenCalledWith(
      { filename: 'ktp.pdf' },
      'uploads/ktp',
    );
    expect(prisma.lembaga_budaya.update).toHaveBeenCalledWith({
      where: { lembaga_id: 'lembaga-1' },
      data: {
        masa_berlaku_sampai: new Date('2026-12-31'),
        sertifikat_file: 'uploads/sertifikat/sertifikat.pdf',
      },
    });
    expect(prisma.sertifikat_nik.updateMany).toHaveBeenCalledWith({
      where: { lembaga_id: 'lembaga-1' },
      data: {
        tanggal_berlaku_sampai: new Date('2026-12-31'),
        file_path: 'uploads/sertifikat/sertifikat.pdf',
      },
    });
    expect(prisma.kepala_lembaga.update).toHaveBeenCalledWith({
      where: { kepala_id: 'kepala-1' },
      data: {
        file_ktp: 'uploads/ktp/ktp.pdf',
      },
    });
  });

  it('rejects nik_lembaga mutation in admin update path', async () => {
    const lembaga = {
      lembaga_id: 'lembaga-1',
      user_id: 'user-1',
      email: 'old@example.com',
      nik_lembaga: 'NIK-1',
      kepala_lembaga: null,
      users: {},
    };
    const prisma: MockAdminLembagaPrisma = {
      lembaga_budaya: {
        findUnique: jest.fn().mockResolvedValue(lembaga),
        findFirst: jest.fn().mockResolvedValue(null),
        update: jest.fn(),
      },
      users: {
        findUnique: jest.fn().mockResolvedValue(null),
        update: jest.fn(),
      },
      sertifikat_nik: {
        updateMany: jest.fn(),
      },
      kepala_lembaga: {
        update: jest.fn(),
      },
      $transaction: jest.fn(),
    };
    const service = new AdminLembagaService(prisma as never, {} as never);

    await expect(
      service.updateLembagaInfo('lembaga-1', {
        nik_lembaga: 'NIK-2',
      }),
    ).rejects.toThrow(
      new ForbiddenException('NIK lembaga tidak dapat diubah.'),
    );
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });
});
