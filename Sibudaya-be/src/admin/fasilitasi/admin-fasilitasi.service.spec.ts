import { AdminFasilitasiService } from './admin-fasilitasi.service';
import { STATUS } from '../../common/constants/status.constants';

describe('AdminFasilitasiService quota counts', () => {
  it('counts only non-rejected pengajuan when listing paket quota usage', async () => {
    const prisma = {
      jenis_fasilitasi: {
        findUnique: jest.fn().mockResolvedValue({
          jenis_fasilitasi_id: 1,
          paket_fasilitasi: [
            {
              paket_id: 'paket-1',
              kuota: 2,
            },
          ],
        }),
      },
      pengajuan: {
        count: jest.fn().mockResolvedValue(1),
      },
    };
    const service = new AdminFasilitasiService(prisma as never, {} as never);

    await service.findJenisByIdWithQuota(1);

    expect(prisma.pengajuan.count).toHaveBeenCalledWith({
      where: {
        paket_id: 'paket-1',
        status: { notIn: [STATUS.DITOLAK] },
      },
    });
  });
});

describe('AdminFasilitasiService deletePaket', () => {
  it('soft deletes paket even when old pengajuan still reference it', async () => {
    const prisma = {
      paket_fasilitasi: {
        findUnique: jest.fn().mockResolvedValue({
          paket_id: 'paket-used',
          deleted_at: null,
          _count: { pengajuan: 2 },
        }),
        update: jest.fn().mockResolvedValue({ paket_id: 'paket-used' }),
        delete: jest.fn(),
      },
      pengajuan: {
        count: jest.fn(),
      },
    };
    const service = new AdminFasilitasiService(prisma as never, {} as never);

    await expect(service.deletePaket('paket-used')).resolves.toEqual({
      message: 'Paket fasilitasi berhasil dihapus',
      paket_id: 'paket-used',
    });

    expect(prisma.paket_fasilitasi.update).toHaveBeenCalledWith({
      where: { paket_id: 'paket-used' },
      data: { deleted_at: expect.any(Date) as unknown as Date },
    });
    expect(prisma.paket_fasilitasi.delete).not.toHaveBeenCalled();
    expect(prisma.pengajuan.count).not.toHaveBeenCalled();
  });
});
