import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VerifyEmailDto {
  @ApiProperty({
    example: 'abc123token...',
    description: 'Token verifikasi yang dikirim ke email',
  })
  @IsString()
  @IsNotEmpty({ message: 'Token verifikasi wajib diisi' })
  token: string;
}
