import { Reflector } from '@nestjs/core';
import { AdminFasilitasiController } from './admin-fasilitasi.controller';
import { ROLES_KEY, Role } from '../../auth/decorators/roles.decorator';

describe('AdminFasilitasiController roles', () => {
  it('allows regular admin and super admin to access fasilitasi CRUD endpoints', () => {
    const roles = new Reflector().get<Role[]>(
      ROLES_KEY,
      AdminFasilitasiController,
    );

    expect(roles).toEqual([Role.ADMIN, Role.SUPER_ADMIN]);
  });
});
