import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class RegionService {
  constructor(private readonly prisma: PrismaService) {}

  async getProvinsi() {
    return this.prisma.reg_provinsi.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async getKabupaten(provinsiId: string) {
    return this.prisma.reg_kabupaten.findMany({
      where: { provinsi_id: provinsiId },
      orderBy: { name: 'asc' },
    });
  }

  async getKecamatan(kabupatenId: string) {
    return this.prisma.reg_kecamatan.findMany({
      where: { kabupaten_id: kabupatenId },
      orderBy: { name: 'asc' },
    });
  }

  async getKelurahan(kecamatanId: string) {
    return this.prisma.reg_kelurahan.findMany({
      where: { kecamatan_id: kecamatanId },
      orderBy: { name: 'asc' },
    });
  }
}
