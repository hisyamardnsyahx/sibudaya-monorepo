import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import { AuthService } from '../auth.service';

/**
 * LocalStrategy
 * Digunakan untuk NIK lembaga & password login (POST /auth/login).
 * Passport akan otomatis memanggil validate() dan menempel hasilnya ke req.user.
 */
@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly authService: AuthService) {
    super({ usernameField: 'nik_lembaga' });
  }

  async validate(nik_lembaga: string, password: string) {
    const user = await this.authService.validateUserByNik(
      nik_lembaga,
      password,
    );
    if (!user) {
      throw new UnauthorizedException('NIK lembaga atau password salah');
    }
    return user;
  }
}
