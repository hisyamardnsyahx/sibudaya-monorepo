import { LembagaService } from './lembaga.service';

describe('LembagaService sertifikat NIK', () => {
  type MockLembagaPrisma = {
    lembaga_budaya: {
      findUnique: jest.Mock;
    };
    sertifikat_nik: {
      upsert: jest.Mock;
    };
  };

  function createService() {
    const lembaga = {
      lembaga_id: 'lembaga-1',
      user_id: 'user-1',
      kepala_lembaga: null,
      sertifikat_nik: {
        file_path: 'uploads/sertifikat/old.pdf',
      },
    };
    const prisma: MockLembagaPrisma = {
      lembaga_budaya: {
        findUnique: jest.fn().mockResolvedValue(lembaga),
      },
      sertifikat_nik: {
        upsert: jest.fn().mockResolvedValue({ nik_id: 'nik-1' }),
      },
    };
    const uploadService = {
      replaceFileFromMulter: jest
        .fn()
        .mockReturnValue('uploads/sertifikat/new.pdf'),
    };

    return {
      service: new LembagaService(prisma as never, uploadService as never),
      prisma,
      uploadService,
    };
  }

  it('upserts sertifikat NIK for the current lembaga', async () => {
    const { service, prisma, uploadService } = createService();
    const file = { filename: 'new.pdf' } as Express.Multer.File;

    await service.uploadSertifikatNik(
      'user-1',
      {
        nomor_nik: 'NIK-2026',
        tanggal_terbit: '2026-01-01',
        tanggal_berlaku_sampai: '2027-01-01',
      },
      file,
    );

    expect(uploadService.replaceFileFromMulter).toHaveBeenCalledWith(
      file,
      'uploads/sertifikat/old.pdf',
    );
    expect(prisma.sertifikat_nik.upsert).toHaveBeenCalledWith({
      where: { lembaga_id: 'lembaga-1' },
      create: {
        lembaga_id: 'lembaga-1',
        nomor_nik: 'NIK-2026',
        file_path: 'uploads/sertifikat/new.pdf',
        tanggal_terbit: new Date('2026-01-01'),
        tanggal_berlaku_sampai: new Date('2027-01-01'),
      },
      update: {
        nomor_nik: 'NIK-2026',
        file_path: 'uploads/sertifikat/new.pdf',
        tanggal_terbit: new Date('2026-01-01'),
        tanggal_berlaku_sampai: new Date('2027-01-01'),
        status_verifikasi: 'PENDING',
        catatan_admin: null,
      },
    });
  });
});
