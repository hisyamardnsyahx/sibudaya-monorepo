import {
  Body,
  Controller,
  Get,
  Patch,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { LembagaService } from './lembaga.service';
import { createDiskStorage } from '../common/upload/multer-storage.util';
import {
  imageAndPdfFilter,
  MAX_FILE_SIZE,
} from '../common/upload/file-filter.util';
import {
  UpdateKepalaLembagaDto,
  UpdateLembagaProfileDto,
  UploadSertifikatNikDto,
} from './dto/lembaga.dto';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Role, Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Lembaga')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.LEMBAGA, Role.USER)
@Controller('lembaga')
export class LembagaController {
  constructor(private readonly lembagaService: LembagaService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Lihat data profile lembaga dan kepala lembaga' })
  findProfile(@CurrentUser() user: { user_id: string }) {
    return this.lembagaService.getProfile(user.user_id);
  }

  @Patch('profile')
  @ApiOperation({ summary: 'Update profile lembaga (field non-kritis)' })
  updateProfile(
    @CurrentUser() user: { user_id: string },
    @Body() dto: UpdateLembagaProfileDto,
  ) {
    return this.lembagaService.updateLembagaProfile(user.user_id, dto);
  }

  @Patch('kepala-lembaga')
  @ApiOperation({ summary: 'Update profile kepala lembaga' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file_ktp', {
      storage: createDiskStorage('uploads/ktp'),
      fileFilter: imageAndPdfFilter,
      limits: { fileSize: MAX_FILE_SIZE },
    }),
  )
  updateKepalaLembaga(
    @CurrentUser() user: { user_id: string },
    @Body() dto: UpdateKepalaLembagaDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.lembagaService.updateKepalaLembaga(user.user_id, dto, file);
  }

  @Patch('me/sertifikat-nik')
  @ApiOperation({ summary: 'Upload atau perbarui sertifikat NIK lembaga' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: createDiskStorage('uploads/sertifikat'),
      fileFilter: imageAndPdfFilter,
      limits: { fileSize: MAX_FILE_SIZE },
    }),
  )
  uploadSertifikatNik(
    @CurrentUser() user: { user_id: string },
    @Body() dto: UploadSertifikatNikDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.lembagaService.uploadSertifikatNik(user.user_id, dto, file);
  }
}
