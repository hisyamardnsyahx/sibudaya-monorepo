import { validate } from 'class-validator';
import { ResetPasswordDto } from './reset-password.dto';

describe('ResetPasswordDto', () => {
  it('validates short new password with exact message', async () => {
    const dto = new ResetPasswordDto();
    dto.token = 'reset-token';
    dto.newPassword = 'abcde';
    dto.confirmPassword = 'abcde';

    const errors = await validate(dto);
    const passwordError = errors.find(
      (error) => error.property === 'newPassword',
    );

    expect(passwordError?.constraints?.minLength).toBe(
      'Password minimal 8 karakter.',
    );
  });
});
