import { Controller, Get, Param, Query } from '@nestjs/common';
import { RegionService } from './region.service';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Regions')
@Controller('regions')
export class RegionController {
  constructor(private readonly regionService: RegionService) {}

  @Get('provinsi')
  @ApiOperation({ summary: 'Daftar semua provinsi (saat ini hanya DIY)' })
  getProvinsi() {
    return this.regionService.getProvinsi();
  }

  @Get('kabupaten')
  @ApiOperation({ summary: 'Daftar kabupaten berdasarkan ID provinsi' })
  @ApiQuery({ name: 'provinsi_id', required: true })
  getKabupaten(@Query('provinsi_id') provinsiId: string) {
    return this.regionService.getKabupaten(provinsiId);
  }

  @Get('kecamatan')
  @ApiOperation({ summary: 'Daftar kecamatan berdasarkan ID kabupaten' })
  @ApiQuery({ name: 'kabupaten_id', required: true })
  getKecamatan(@Query('kabupaten_id') kabupatenId: string) {
    return this.regionService.getKecamatan(kabupatenId);
  }

  @Get('kelurahan')
  @ApiOperation({ summary: 'Daftar kelurahan berdasarkan ID kecamatan' })
  @ApiQuery({ name: 'kecamatan_id', required: true })
  getKelurahan(@Query('kecamatan_id') kecamatanId: string) {
    return this.regionService.getKelurahan(kecamatanId);
  }
}
