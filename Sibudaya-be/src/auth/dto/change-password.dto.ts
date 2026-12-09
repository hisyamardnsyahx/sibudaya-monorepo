import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({
    example: 'password-lama',
    description: 'Password akun saat ini',
  })
  @IsString()
  @IsNotEmpty({ message: 'Password lama wajib diisi' })
  current_password: string;

  @ApiProperty({
    example: 'password-baru',
    description: 'Password baru minimal 8 karakter',
  })
  @IsString()
  @IsNotEmpty({ message: 'Password baru wajib diisi' })
  @MinLength(8, { message: 'Password baru minimal 8 karakter' })
  password: string;

  @ApiProperty({
    example: 'password-baru',
    description: 'Konfirmasi password baru',
  })
  @IsString()
  @IsNotEmpty({ message: 'Konfirmasi password wajib diisi' })
  confirm_password: string;
}
