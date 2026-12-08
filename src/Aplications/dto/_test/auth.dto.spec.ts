import {
  ForgetPasswordDto,
  HttpOkLoginResponseDto,
  HttpOkRefreshResponseDto,
  HttpOkVerifyRegisterResponseDto,
  LoginDto,
  LoginResponseDto,
  RefreshDto,
  RefreshResponseDto,
  RegisterDto,
  ResetPasswordDto,
  VerifyRegisterDto,
  VerifyRegisterResponseDto,
} from '../auth.dto';

describe('Auth DTO', () => {
  describe('RegisterDto', () => {
    it('should create RegisterDto object correctly', () => {
      // Arrange
      const payload: object = {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        password: 'password1',
      };

      // Action
      const registerDto = new RegisterDto();
      Object.assign(registerDto, payload);

      // Assert
      expect(registerDto.name).toEqual('Maudy Sukaiga');
      expect(registerDto.email).toEqual('maudy@test.id');
      expect(registerDto.password).toEqual('password1');
    });
  });

  describe('LoginDto', () => {
    it('should create LoginDto object correctly', () => {
      // Arrange
      const payload: object = {
        email: 'maudy@test.id',
        password: 'password1',
      };

      // Action
      const loginDto = new LoginDto();
      Object.assign(loginDto, payload);

      // Assert
      expect(loginDto.email).toEqual('maudy@test.id');
      expect(loginDto.password).toEqual('password1');
    });
  });

  describe('LoginResponseDto', () => {
    it('should create LoginResponseDto object correctly', () => {
      // Arrange
      const payload: LoginResponseDto = {
        id: 'user-123',
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        role: 'user',
        token: 'token.aiu',
        refreshToken: 'refresh_token.aiu',
      };

      // Action
      const loginResponseDto = new LoginResponseDto(payload);

      // Assert
      expect(loginResponseDto.name).toEqual(payload.name);
      expect(loginResponseDto.email).toEqual(payload.email);
      expect(loginResponseDto.role).toEqual(payload.role);
      expect(loginResponseDto.token).toEqual(payload.token);
      expect(loginResponseDto.refreshToken).toEqual(payload.refreshToken);
    });
  });

  describe('RefreshDto', () => {
    it('should create RefreshDto object correctly', () => {
      // Arrange
      const payload: object = {
        refreshToken: 'refreshToken.aiu',
      };

      // Action
      const refreshDto = new RefreshDto();
      Object.assign(refreshDto, payload);

      // Assert
      expect(refreshDto.refreshToken).toEqual('refreshToken.aiu');
    });
  });

  describe('VerifyRegisterDto', () => {
    it('should VerifyRegisterDto object correctly', () => {
      // Arrange
      const payload: object = {
        email: 'maudy@test.id',
        otp: '231888',
      };

      // Action
      const verifyRegisterDto = new VerifyRegisterDto();
      Object.assign(verifyRegisterDto, payload);

      // Assert
      expect(verifyRegisterDto.email).toEqual('maudy@test.id');
      expect(verifyRegisterDto.otp).toEqual('231888');
    });
  });

  describe('VerifyRegisterResponseDto', () => {
    it('should VerifyRegisterResponseDto object correctly', () => {
      // Arrange
      const payload: VerifyRegisterResponseDto = {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        role: 'user',
      };

      // Action
      const verifyRegisterResponseDto = new VerifyRegisterResponseDto(payload);

      // Assert
      expect(verifyRegisterResponseDto.name).toEqual(payload.name);
      expect(verifyRegisterResponseDto.email).toEqual(payload.email);
      expect(verifyRegisterResponseDto.role).toEqual(payload.role);
    });
  });

  describe('RefreshResponseDto', () => {
    it('should RefreshResponseDto object correctly', () => {
      // Arrange
      const payload: object = {
        token: 'token.aiu',
      };

      // Action
      const refreshResponseDto = new RefreshResponseDto();
      Object.assign(refreshResponseDto, payload);

      // Assert
      expect(refreshResponseDto.token).toEqual('token.aiu');
    });
  });

  describe('ForgetPasswordDto', () => {
    it('should create ForgetPasswordDto object correctly', () => {
      // Arrange
      const payload: object = {
        email: 'maudy@test.id',
      };

      // Action
      const forgetPasswordDto = new ForgetPasswordDto();
      Object.assign(forgetPasswordDto, payload);

      // Assert
      expect(forgetPasswordDto.email).toEqual('maudy@test.id');
    });
  });

  describe('ResetPasswordDto', () => {
    it('should create ResetPasswordDto object correctly', () => {
      // Arrange
      const payload: object = {
        email: 'maudy@test.id',
        otp: '231888',
        new_password: 'password2',
      };

      // Action
      const resetPasswordDto = new ResetPasswordDto();
      Object.assign(resetPasswordDto, payload);

      // Assert
      expect(resetPasswordDto.email).toEqual('maudy@test.id');
      expect(resetPasswordDto.otp).toEqual('231888');
      expect(resetPasswordDto.new_password).toEqual('password2');
    });
  });

  describe('HttpOkVerifyRegisterResponseDto', () => {
    it('should create HttpOkVerifyRegisterResponseDto object correctly', () => {
      // Arrange
      const payload: HttpOkVerifyRegisterResponseDto = {
        message: 'User berhasil registrasi',
        data: {
          name: 'Maudy Sukaiga',
          email: 'maudy@test.id',
          role: 'user',
        },
      };

      // Action
      const httpOkVerifyRegisterResponseDto =
        new HttpOkVerifyRegisterResponseDto();
      Object.assign(httpOkVerifyRegisterResponseDto, payload);

      // Assert
      expect(httpOkVerifyRegisterResponseDto.message).toEqual(payload.message);
      expect(httpOkVerifyRegisterResponseDto.data).toStrictEqual(payload.data);
    });
  });

  describe('HttpOkLoginResponseDto', () => {
    it('should create HttpOkLoginResponseDto object correctly', () => {
      // Arrange
      const payload: HttpOkLoginResponseDto = {
        message: 'User berhasil login',
        data: {
          id: 'user-123',
          name: 'Maudy Sukaiga',
          email: 'maudy@test.id',
          role: 'user',
          token: 'token.aiu',
          refreshToken: 'refresh_token.aiu',
        },
      };

      // Action
      const httpOkLoginResponseDto = new HttpOkLoginResponseDto();
      Object.assign(httpOkLoginResponseDto, payload);

      // Assert
      expect(httpOkLoginResponseDto.message).toEqual(payload.message);
      expect(httpOkLoginResponseDto.data).toStrictEqual(payload.data);
    });
  });

  describe('HttpOkRefreshResponseDto', () => {
    it('should create HttpOkRefreshResponseDto object correctly', () => {
      // Arrange
      const payload: HttpOkRefreshResponseDto = {
        message: 'Token baru berhasil dibuat',
        data: {
          token: 'token.aiu',
          refreshToken: 'refresh-token',
        },
      };

      // Action
      const httpOkRefreshResponseDto = new HttpOkRefreshResponseDto();
      Object.assign(httpOkRefreshResponseDto, payload);

      // Assert
      expect(httpOkRefreshResponseDto.message).toEqual(payload.message);
      expect(httpOkRefreshResponseDto.data).toStrictEqual(payload.data);
    });
  });

  describe('DTO as data container (no validation)', () => {
    it('should leave every declared field undefined on fresh request instance', () => {
      // Action
      const register = new RegisterDto();
      const login = new LoginDto();
      const verify = new VerifyRegisterDto();
      const reset = new ResetPasswordDto();

      // Assert
      expect(Object.keys(register)).toStrictEqual([
        'name',
        'email',
        'password',
      ]);
      expect(Object.keys(login)).toStrictEqual(['email', 'password']);
      expect(Object.keys(verify)).toStrictEqual(['email', 'otp']);
      expect(reset.new_password).toBeUndefined();
      expect(login.password).toBeUndefined();
    });

    it('should keep empty password because rule lives in zod', () => {
      // Arrange
      const register = new RegisterDto();

      // Action
      register.password = '';

      // Assert
      expect(register.password).toEqual('');
    });

    it('should not leak password through login response', () => {
      // Arrange
      const payload = {
        id: '4600c6bd-94e1-4387-a741-d3bafb33d721',
        name: 'maudy@test.id',
        email: 'maudy@test.id',
        role: 'user',
        token: 'token',
        refreshToken: 'refresh-token',
        password: 'rahasia',
      } as LoginResponseDto;

      // Action
      const res = new LoginResponseDto(payload);

      // Assert
      expect(Object.keys(res)).toStrictEqual([
        'id',
        'name',
        'email',
        'role',
        'token',
        'refreshToken',
      ]);
      expect(Object.hasOwn(res, 'password')).toBe(false);
      expect(JSON.stringify(res)).not.toContain('rahasia');
    });

    it('should not leak password through verify register response', () => {
      // Arrange
      const payload = {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        role: 'user',
        password: 'rahasia',
      } as VerifyRegisterResponseDto;

      // Action
      const res = new VerifyRegisterResponseDto(payload);

      // Assert
      expect(Object.keys(res)).toStrictEqual(['name', 'email', 'role']);
      expect(JSON.stringify(res)).not.toContain('rahasia');
      expect(res.role).toEqual('user');
    });

    it('should only carry token on refresh response', () => {
      // Arrange
      const res = new RefreshResponseDto();

      // Action
      res.token = 'token-baru';
      res.refreshToken = 'refresh-token';

      // Assert
      expect(Object.keys(res)).toStrictEqual(['token', 'refreshToken']);
      expect(res.token).toEqual('token-baru');
      expect(res.refreshToken).toEqual('refresh-token');
    });
  });
});
