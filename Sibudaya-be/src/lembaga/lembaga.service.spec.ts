import { LembagaService } from './lembaga.service';
import { ForbiddenException } from '@nestjs/common';

describe('LembagaService sertifikat NIK', () => {
  type MockLembagaPrisma = {
    lembaga_budaya: {
      findUnique: jest.Mock;
      update: jest.Mock;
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
        update: jest.fn().mockResolvedValue(lembaga),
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

  it('rejects nik_lembaga update from lembaga profile path', async () => {
    const { service } = createService();

    await expect(
      service.updateLembagaProfile('user-1', {
        nik_lembaga: 'NIK-BARU',
      }),
    ).rejects.toThrow(
      new ForbiddenException('NIK lembaga tidak dapat diubah.'),
    );
  });

  it('rejects non-whitelisted fields in lembaga profile update path', async () => {
    const { service } = createService();

    await expect(
      service.updateLembagaProfile('user-1', {
        alamat: 'Alamat Baru',
      }),
    ).rejects.toThrow(
      new ForbiddenException(
        'Perubahan data ini tidak dapat dilakukan melalui akun lembaga. Silakan ajukan melalui Dinas Kebudayaan.',
      ),
    );
  });

  it('updates only rekening fields for lembaga profile path', async () => {
    const { service, prisma } = createService();

    await service.updateLembagaProfile('user-1', {
      nomor_rekening: ' 1234567890 ',
      nama_bank: ' BPD ',
      nama_pemegang_rekening: ' Budaya Jaya ',
    });

    expect(prisma.lembaga_budaya.update).toHaveBeenCalledWith({
      where: { user_id: 'user-1' },
      data: {
        nomor_rekening: '1234567890',
        nama_bank: 'BPD',
        nama_pemegang_rekening: 'Budaya Jaya',
      },
      include: { kepala_lembaga: true },
    });
  });
});
