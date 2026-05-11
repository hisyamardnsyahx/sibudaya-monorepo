import { IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class RecordVisitDto {
  @ApiPropertyOptional({ example: '/dashboard', description: 'Path halaman yang dikunjungi' })
  @IsString()
  @MaxLength(500)
  @IsOptional()
  path?: string;
}
