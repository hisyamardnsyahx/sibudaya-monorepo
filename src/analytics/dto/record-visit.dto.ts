import { IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class RecordVisitDto {
  @ApiPropertyOptional({
    example: '/dashboard',
    description: 'Path halaman yang dikunjungi',
  })
  @IsString()
  @MaxLength(500)
  @IsOptional()
  path?: string;

  @ApiPropertyOptional({
    example: '7d6a1d62-3f47-4a80-a76c-d60a9ed35e4f',
    description: 'ID anonim per browser untuk menghitung sesi unik harian',
  })
  @IsString()
  @MaxLength(128)
  @IsOptional()
  visitor_id?: string;
}
