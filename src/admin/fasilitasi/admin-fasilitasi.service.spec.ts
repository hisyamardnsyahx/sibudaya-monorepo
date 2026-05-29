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
