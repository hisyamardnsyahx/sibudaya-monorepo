import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  FileFieldsInterceptor,
  FileInterceptor,
} from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Role, Roles } from '../../auth/decorators/roles.decorator';
import { AdminLembagaService } from './admin-lembaga.service';
import {
  UpdateAdminLembagaDto,
  UpdateAdminLembagaPasswordDto,
} from './dto/admin-lembaga.dto';
import { createDiskStorage } from '../../common/upload/multer-storage.util';
import {
  imageAndPdfFilter,
  imageFilter,
  MAX_FILE_SIZE,
} from '../../common/upload/file-filter.util';

@ApiTags('Admin - Lembaga Budaya')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.SUPER_ADMIN)
@Controller('admin/lembaga')
export class AdminLembagaController {
  constructor(private readonly service: AdminLembagaService) {}

  @Get()
  @ApiOperation({ summary: 'Daftar semua lembaga budaya (Admin/Superadmin)' })
  findAll() {
    return this.service.findAllLembaga();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Detail lembaga budaya beserta riwayat pengajuannya',
  })
  findOne(@Param('id') id: string) {
    return this.service.findLembagaById(id);
  }

  @Patch(':id/informasi')
  @ApiOperation({
    summary: 'Edit informasi lembaga budaya dan upload ulang dokumen',
  })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'sertifikat_file', maxCount: 1 },
        { name: 'file_ktp', maxCount: 1 },
      ],
      {
        storage: createDiskStorage('uploads'), // Simpan ke base uploads, akan di-route ke folder yang sesuai nantinya jika perlu
        fileFilter: imageAndPdfFilter,
        limits: { fileSize: MAX_FILE_SIZE },
      },
    ),
  )
  updateInfo(
    @Param('id') id: string,
    @Body() dto: UpdateAdminLembagaDto,
    @UploadedFiles()
    files?: {
      sertifikat_file?: Express.Multer.File[];
      file_ktp?: Express.Multer.File[];
    },
  ) {
    return this.service.updateLembagaInfo(id, dto, files);
  }

  @Patch(':id/avatar')
  @ApiOperation({ summary: 'Upload/Update foto profil (avatar) lembaga' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('avatar', {
      storage: createDiskStorage('uploads/avatars'),
      fileFilter: imageFilter,
      limits: { fileSize: MAX_FILE_SIZE },
    }),
  )
  updateAvatar(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.service.updateAvatar(id, file);
  }

  @Patch(':id/password')
  @ApiOperation({ summary: 'Reset/Ubah password lembaga' })
  updatePassword(
    @Param('id') id: string,
    @Body() dto: UpdateAdminLembagaPasswordDto,
  ) {
    return this.service.updatePassword(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Hapus akun lembaga budaya' })
  remove(@Param('id') id: string) {
    return this.service.deleteLembaga(id);
  }
}
