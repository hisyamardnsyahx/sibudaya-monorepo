import { NotifikasiService } from './notifikasi.service';

describe('NotifikasiService sender context', () => {
  function createService() {
    const prisma = {
      users: {
        findUnique: jest.fn().mockResolvedValue({
          first_name: null,
          last_name: null,
          email: 'ayuatikah188@gmail.com',
          lembaga_budaya: { nama_lembaga: 'Sanggar Ppppppppp' },
        }),
        findMany: jest.fn().mockResolvedValue([{ user_id: 'admin-1' }]),
      },
      notifikasi: {
        createMany: jest.fn(),
      },
    };

    return { service: new NotifikasiService(prisma as never), prisma };
  }

  it('uses nama_lembaga instead of user email for admin sender context', async () => {
    const { service, prisma } = createService();

    await service.kirimKeAdminDanSuperAdmin(
      'Pengajuan Fasilitasi Pentas Baru',
      'Ada pengajuan Fasilitasi Pentas baru yang perlu diperiksa (ppppppppp).',
      'user-1',
    );

    expect(prisma.notifikasi.createMany).toHaveBeenCalledWith({
      data: [
        {
          user_id: 'admin-1',
          judul: 'Pengajuan Fasilitasi Pentas Baru - Dari: Sanggar Ppppppppp',
          pesan:
            'Ada pengajuan Fasilitasi Pentas baru yang perlu diperiksa (ppppppppp). (Dari: Sanggar Ppppppppp)',
        },
      ],
    });
  });

  it('replaces stored sender email with nama_lembaga when reading old notifications', async () => {
    const prisma = {
      notifikasi: {
        findMany: jest.fn().mockResolvedValue([
          {
            notifikasi_id: 'notif-1',
            user_id: 'admin-1',
            judul:
              'Pengajuan Fasilitasi Pentas Baru - Dari: ayuatikah188@gmail.com',
            pesan:
              'Ada pengajuan Fasilitasi Pentas baru yang perlu diperiksa (ppppppppp). (Dari: ayuatikah188@gmail.com)',
            status_baca: false,
            created_at: new Date('2026-06-05T00:00:00.000Z'),
          },
        ]),
      },
      users: {
        findMany: jest.fn().mockResolvedValue([
          {
            email: 'ayuatikah188@gmail.com',
            lembaga_budaya: { nama_lembaga: 'Sanggar Ppppppppp' },
          },
        ]),
      },
    };
    const service = new NotifikasiService(prisma as never);

    const response = await service.findByUser('admin-1');

    expect(response).toEqual({
      total: 1,
      data: [
        expect.objectContaining({
          judul: 'Pengajuan Fasilitasi Pentas Baru - Dari: Sanggar Ppppppppp',
          pesan:
            'Ada pengajuan Fasilitasi Pentas baru yang perlu diperiksa (ppppppppp). (Dari: Sanggar Ppppppppp)',
        }),
      ],
    });
  });
});
