import { BadRequestException } from '@nestjs/common';
import { STATUS } from '../../common/constants/status.constants';
import { PengajuanSubmissionService } from './pengajuan-submission.service';
import { CreatePengajuanHibahDto, CreatePengajuanPentasDto } from '../dto/create-pengajuan.dto';

describe('PengajuanSubmissionService', () => {
  type MockSubmissionPrisma = {
    lembaga_budaya: {
      findUnique: jest.Mock;
    };
    paket_fasilitasi: {
      findFirst: jest.Mock;
    };
    pengajuan: {
      count: jest.Mock;
      findFirst: jest.Mock;
      create: jest.Mock;
    };
    $transaction: jest.Mock;
  };

  const userId = 'user-1';
  const lembaga = { lembaga_id: 'lembaga-1' };
  const proposalFile = {
    destination: 'uploads/proposal',
    filename: 'proposal.pdf',
  } as Express.Multer.File;
  const hibahDto: CreatePengajuanHibahDto = {
    jenis_kegiatan: 'Gamelan Slendro Pelog',
    paket_id: 'paket-1',
    nama_penerima: 'Wayan Sujana',
    email_penerima: 'wayan@example.com',
    no_hp_penerima: '081234567890',
    alamat_pengiriman: 'Jl. Kaliurang No. 10',
    provinsi: 'Daerah Istimewa Yogyakarta',
    kabupaten_kota: 'Sleman',
    kecamatan: 'Depok',
    kelurahan_desa: 'Caturtunggal',
    kode_pos: '55281',
  };
  const pentasDto: CreatePengajuanPentasDto = {
    jenis_kegiatan: 'Pentas Seni',
    paket_id: 'paket-2',
    email: 'budi@example.com',
    no_hp: '081234567890',
    judul_kegiatan: 'Pentas Seni Tribhuwana 2026',
    tujuan_kegiatan: 'Melestarikan seni tari tradisional Yogyakarta',
    lokasi_kegiatan: 'Gedung Societet, Yogyakarta',
    tanggal_mulai: '2026-07-01',
    tanggal_selesai: '2026-07-03',
    total_pengajuan_dana: 30000000,
    nomor_rekening: '1234567890',
    nama_pemegang_rekening: 'Budi Santoso',
    nama_bank: 'Bank Mandiri',
    alamat_lembaga: 'Jl. Malioboro No. 1, Yogyakarta',
  };

  function createService({
    paket = {
      paket_id: 'paket-1',
      kuota: 1,
      frekuensi_pengajuan: 'BERKALI_KALI',
    },
    usedQuota = 1,
  }: {
    paket?: {
      paket_id: string;
      kuota: number;
      frekuensi_pengajuan: string;
    } | null;
    usedQuota?: number;
  } = {}) {
    const prisma: MockSubmissionPrisma = {
      lembaga_budaya: {
        findUnique: jest.fn().mockResolvedValue(lembaga),
      },
      paket_fasilitasi: {
        findFirst: jest.fn().mockResolvedValue(paket),
      },
      pengajuan: {
        count: jest.fn().mockResolvedValue(usedQuota),
        findFirst: jest.fn().mockResolvedValue(null),
        create: jest.fn(),
      },
      $transaction: jest.fn(
        (callback: (transaction: MockSubmissionPrisma) => unknown) =>
          Promise.resolve(callback(prisma)),
      ),
    };
    const uploadService = {
      buildFilePathFromMulter: jest
        .fn()
        .mockReturnValue('uploads/proposal/proposal.pdf'),
    };
    const notifierService = {
      kirimKeAdminDanSuperAdmin: jest.fn(),
    };

    return {
      service: new PengajuanSubmissionService(
        prisma as never,
        uploadService as never,
        notifierService as never,
      ),
      prisma,
    };
  }

  it('rejects Pentas submission when there is an active Pentas submission', async () => {
    const { service, prisma } = createService();
    prisma.pengajuan.findFirst.mockResolvedValue({
      pengajuan_id: 'active-pentas-1',
      jenis_fasilitasi_id: 1,
    });

    await expect(
      service.submitPentas(userId, pentasDto, proposalFile),
    ).rejects.toThrow(
      new BadRequestException(
        'Anda memiliki pengajuan fasilitasi pentas yang sedang dalam proses.',
      ),
    );

    expect(prisma.pengajuan.findFirst).toHaveBeenCalledWith({
      where: {
        lembaga_id: lembaga.lembaga_id,
        jenis_fasilitasi_id: 1,
        status: {
          notIn: [STATUS.DITOLAK, STATUS.SELESAI],
        },
      },
    });
  });

  it('rejects Hibah submission when there is an active Hibah submission', async () => {
    const { service, prisma } = createService();
    prisma.pengajuan.findFirst.mockResolvedValue({
      pengajuan_id: 'active-hibah-1',
      jenis_fasilitasi_id: 2,
    });

    await expect(
      service.submitHibah(userId, hibahDto, proposalFile),
    ).rejects.toThrow(
      new BadRequestException(
        'Anda memiliki pengajuan fasilitasi hibah yang sedang dalam proses.',
      ),
    );

    expect(prisma.pengajuan.findFirst).toHaveBeenCalledWith({
      where: {
        lembaga_id: lembaga.lembaga_id,
        jenis_fasilitasi_id: 2,
        status: {
          notIn: [STATUS.DITOLAK, STATUS.SELESAI],
        },
      },
    });
  });

  it('rejects Hibah submission when selected package quota is exhausted', async () => {
    const { service, prisma } = createService();

    await expect(
      service.submitHibah(userId, hibahDto, proposalFile),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prisma.pengajuan.count).toHaveBeenCalledWith({
      where: {
        paket_id: 'paket-1',
        status: { notIn: [STATUS.DITOLAK] },
      },
    });
    expect(prisma.pengajuan.create).not.toHaveBeenCalled();
  });

  it('creates Hibah submission inside the quota transaction', async () => {
    const { service, prisma } = createService({ usedQuota: 0 });
    prisma.pengajuan.create.mockResolvedValue({
      pengajuan_id: 'pengajuan-1',
    });

    await service.submitHibah(userId, hibahDto, proposalFile);

    expect(prisma.$transaction).toHaveBeenCalled();
    expect(prisma.pengajuan.count).toHaveBeenCalledWith({
      where: {
        paket_id: 'paket-1',
        status: { notIn: [STATUS.DITOLAK] },
      },
    });
    expect(prisma.pengajuan.create).toHaveBeenCalled();
  });
});
