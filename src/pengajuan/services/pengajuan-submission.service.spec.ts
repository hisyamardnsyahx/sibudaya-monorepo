import { BadRequestException } from '@nestjs/common';
import { STATUS } from '../../common/constants/status.constants';
import { PengajuanSubmissionService } from './pengajuan-submission.service';
import { CreatePengajuanHibahDto } from '../dto/create-pengajuan.dto';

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
