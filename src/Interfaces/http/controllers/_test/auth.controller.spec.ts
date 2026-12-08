import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from '../auth.controller';
import { AuthUseCase } from 'src/Aplications/use_case/auth.usecase';
import {
  ForgetPasswordDto,
  HttpOkLoginResponseDto,
  HttpOkVerifyRegisterResponseDto,
  LoginDto,
  LoginResponseDto,
  RefreshDto,
  RegisterDto,
  ResetPasswordDto,
  VerifyRegisterDto,
  VerifyRegisterResponseDto,
} from 'src/Aplications/dto/auth.dto';
import { HttpOkDto } from 'src/Aplications/dto';
import {
  BadRequestException,
  ConflictException,
  HttpException,
  NotFoundException,
  PipeTransform,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Roles } from 'src/Commons/decorators/roles.decorator';
import { ZodValidationPipe } from 'src/Interfaces/pipes/zod-validation.pipe';
import {
  forgetPasswordSchema,
  loginSchema,
  refreshSchema,
  registerSchema,
  resetPasswordSchema,
  verifyRegisterSchema,
} from 'src/Interfaces/validations/auth.validation';

type Handler = (...args: never[]) => unknown;
const proto = AuthController.prototype as unknown as Record<string, Handler>;

describe('AuthController', () => {
  const mockAuthUseCase = {
    register: jest.fn(),
    verifyRegister: jest.fn(),
    login: jest.fn(),
    refresh: jest.fn(),
    requestForgotPassword: jest.fn(),
    resetPassword: jest.fn(),
    logout: jest.fn(),
  };

  let controller: AuthController;
  let usecase: typeof mockAuthUseCase;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthUseCase,
          useValue: mockAuthUseCase,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    usecase = module.get(AuthUseCase);
  });

  describe('POST /auth/register', () => {
    it('should register user and only return message', async () => {
      // Arrange
      const registerDto: RegisterDto = {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        password: 'password1',
      };
      const httpResponseOk: HttpOkDto<null> = {
        message: 'OTP Sent. Please check email',
        data: null,
      };
      usecase.register.mockResolvedValue({
        message: 'OTP Sent. Please check email',
      });

      // Action
      const result = await controller.register(registerDto);

      // Assert
      expect(usecase.register).toHaveBeenCalledWith(registerDto);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('POST /auth/register/verify', () => {
    it('should verify register and return created user data', async () => {
      // Arrange
      const verifyRegisterDto: VerifyRegisterDto = {
        email: 'maudy@test.id',
        otp: '223323',
      };
      const data: VerifyRegisterResponseDto = {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        role: 'user',
      };
      const httpResponseOk: HttpOkVerifyRegisterResponseDto = {
        message: 'User berhasil registrasi',
        data,
      };
      usecase.verifyRegister.mockResolvedValue(data);

      // Action
      const result = await controller.verifyRegister(verifyRegisterDto);

      // Assert
      expect(usecase.verifyRegister).toHaveBeenCalledWith(verifyRegisterDto);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('POST /auth/login', () => {
    it('should login user and return access token with refresh token', async () => {
      // Arrange
      const loginDto: LoginDto = {
        email: 'maudy@test.id',
        password: 'password1',
      };
      const data = new LoginResponseDto({
        id: '4600c6bd-94e1-4387-a741-d3bafb33d721',
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        role: 'user',
        token: 'access_token',
        refreshToken: 'refresh_token',
      });
      const httpResponseOk: HttpOkLoginResponseDto = {
        message: 'User berhasil login',
        data,
      };
      usecase.login.mockResolvedValue(data);

      // Action
      const result = await controller.login(loginDto);

      // Assert
      expect(usecase.login).toHaveBeenCalledWith(loginDto);
      expect(result).toStrictEqual(httpResponseOk);
      expect(result.data.token).toEqual('access_token');
      expect(result.data.refreshToken).toEqual('refresh_token');
    });
  });

  describe('POST /auth/refresh', () => {
    it('should return both new access token and rotated refresh token', async () => {
      // Arrange
      const refreshDto: RefreshDto = { refreshToken: 'refresh_token_lama' };
      const data = {
        token: 'access_token_baru',
        refreshToken: 'refresh_token_baru',
      };
      const httpResponseOk: HttpOkDto<{
        token: string;
        refreshToken: string;
      }> = {
        message: 'Token baru berhasil dibuat',
        data,
      };
      usecase.refresh.mockResolvedValue(data);

      // Action
      const result = await controller.refresh(refreshDto);

      // Assert
      expect(usecase.refresh).toHaveBeenCalledWith(refreshDto);
      expect(result).toStrictEqual(httpResponseOk);
      expect(result.data.refreshToken).not.toEqual(refreshDto.refreshToken);
    });
  });

  describe('POST /auth/forget-password', () => {
    it('should request otp for forgot password', async () => {
      // Arrange
      const forgetPasswordDto: ForgetPasswordDto = {
        email: 'maudy@test.id',
      };
      const httpResponseOk: HttpOkDto<null> = {
        message: 'OTP Sent. Please check email',
        data: null,
      };
      usecase.requestForgotPassword.mockResolvedValue({
        message: 'OTP Sent. Please check email',
      });

      // Action
      const result = await controller.forgetPassword(forgetPasswordDto);

      // Assert
      expect(usecase.requestForgotPassword).toHaveBeenCalledWith(
        forgetPasswordDto,
      );
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('POST /auth/reset-password', () => {
    it('should reset password and only return message', async () => {
      // Arrange
      const resetPasswordDto: ResetPasswordDto = {
        email: 'maudy@test.id',
        otp: '223323',
        new_password: 'password2',
      };
      const httpResponseOk: HttpOkDto<null> = {
        message: 'Password updated successfully',
        data: null,
      };
      usecase.resetPassword.mockResolvedValue({
        message: 'Password updated successfully',
      });

      // Action
      const result = await controller.resetPassword(resetPasswordDto);

      // Assert
      expect(usecase.resetPassword).toHaveBeenCalledWith(resetPasswordDto);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('POST /auth/logout', () => {
    it('should logout user and only return message', async () => {
      // Arrange
      const refreshDto: RefreshDto = { refreshToken: 'refresh_token' };
      const httpResponseOk: HttpOkDto<null> = {
        message: 'User logout successfully',
        data: null,
      };
      usecase.logout.mockResolvedValue({
        message: 'User logout successfully',
      });

      // Action
      const result = await controller.logout(refreshDto);

      // Assert
      expect(usecase.logout).toHaveBeenCalledWith(refreshDto);
      expect(result).toStrictEqual(httpResponseOk);
    });

    it('should not return any token on logout response', async () => {
      // Arrange
      usecase.logout.mockResolvedValue({
        message: 'User logout successfully',
      });

      // Action
      const result = await controller.logout({
        refreshToken: 'refresh_token',
      });

      // Assert
      expect(result.data).toBeNull();
      expect(JSON.stringify(result)).not.toContain('refresh_token');
    });
  });

  const reflector = new Reflector();
  const throttle = (handler: Handler) => ({
    limit: reflector.get<number>('THROTTLER:LIMITlong', handler),
    ttl: reflector.get<number>('THROTTLER:TTLlong', handler),
  });
  const endpointAuth = (): Handler[] => [
    proto.register,
    proto.verifyRegister,
    proto.login,
    proto.refresh,
    proto.forgetPassword,
    proto.resetPassword,
    proto.logout,
  ];

  describe('public endpoint and rate limiter', () => {
    it('should keep every auth endpoint public without guard and role', () => {
      // Assert
      endpointAuth().forEach((handler) => {
        expect(reflector.get(Roles, handler)).toBeUndefined();
        expect(reflector.get<Handler[]>('__guards__', handler)).toBeUndefined();
      });
    });

    it('should limit register and forgot password attempts', () => {
      // Assert
      expect(throttle(proto.register)).toStrictEqual({
        limit: 10,
        ttl: 600000,
      });
      expect(throttle(proto.forgetPassword)).toStrictEqual({
        limit: 5,
        ttl: 600000,
      });
    });

    it('should rate limit every credential endpoint', () => {
      // Assert
      endpointAuth()
        .slice(0, 6)
        .forEach((handler) => {
          const { limit, ttl } = throttle(handler);
          expect(limit).toBeGreaterThan(0);
          expect(ttl).toEqual(600000);
        });
    });

    it('should declare zod validation pipe on every auth endpoint', () => {
      // Assert
      endpointAuth().forEach((handler) => {
        const pipes =
          reflector.get<PipeTransform[]>('__pipes__', handler) ?? [];
        expect(pipes[0]).toBeInstanceOf(ZodValidationPipe);
      });
    });
  });

  describe('reject invalid input', () => {
    it('should reject register with weak password', () => {
      // Arrange
      const pipe = new ZodValidationPipe(registerSchema);
      const basic = { name: 'Maudy Sukaiga', email: 'maudy@test.id' };

      // Action & Assert
      expect(() => {
        pipe.transform({ ...basic, password: 'pendek' });
      }).toThrow(BadRequestException);
      expect(() => {
        pipe.transform({ ...basic, password: 'password' });
      }).toThrow(BadRequestException);
    });

    it('should reject register with invalid email and too long name', () => {
      // Arrange
      const pipe = new ZodValidationPipe(registerSchema);

      // Action & Assert
      expect(() => {
        pipe.transform({
          name: 'Maudy Sukaiga',
          email: 'bukan-email',
          password: 'password1',
        });
      }).toThrow(BadRequestException);
      expect(() => {
        pipe.transform({
          name: 'a'.repeat(121),
          email: 'maudy@test.id',
          password: 'password1',
        });
      }).toThrow(BadRequestException);
    });

    it('should reject login with invalid email and short password', () => {
      // Arrange
      const pipe = new ZodValidationPipe(loginSchema);

      // Action & Assert
      expect(() => {
        pipe.transform({ email: 'bukan-email', password: 'password1' });
      }).toThrow(BadRequestException);
      expect(() => {
        pipe.transform({ email: 'maudy@test.id', password: 'pendek' });
      }).toThrow(BadRequestException);
    });

    it('should reject otp that is not exactly 6 characters', () => {
      // Arrange
      const pipe = new ZodValidationPipe(verifyRegisterSchema);

      // Action & Assert
      expect(() => {
        pipe.transform({ email: 'maudy@test.id', otp: '12345' });
      }).toThrow(BadRequestException);
      expect(() => {
        pipe.transform({ email: 'maudy@test.id', otp: '1234567' });
      }).toThrow(BadRequestException);
    });

    it('should reject refresh and forgot password without required field', () => {
      // Arrange
      const pipeRefresh = new ZodValidationPipe(refreshSchema);
      const pipeForgot = new ZodValidationPipe(forgetPasswordSchema);

      // Action & Assert
      expect(() => {
        pipeRefresh.transform({});
      }).toThrow(BadRequestException);
      expect(() => {
        pipeForgot.transform({ email: 'bukan-email' });
      }).toThrow(BadRequestException);
    });

    it('should reject reset password with weak new password or wrong otp', () => {
      // Arrange
      const pipe = new ZodValidationPipe(resetPasswordSchema);

      // Action & Assert
      expect(() => {
        pipe.transform({
          email: 'maudy@test.id',
          otp: '223323',
          new_password: 'password',
        });
      }).toThrow(BadRequestException);
      expect(() => {
        pipe.transform({
          email: 'maudy@test.id',
          otp: '22332',
          new_password: 'password2',
        });
      }).toThrow(BadRequestException);
    });
  });

  describe('failure path (use case error propagated)', () => {
    const registerDto: RegisterDto = {
      name: 'Maudy Sukaiga',
      email: 'maudy@test.id',
      password: 'password1',
    };

    it('should propagate service unavailable when otp queue is down', async () => {
      // Arrange
      usecase.register.mockRejectedValue(
        new ServiceUnavailableException('Antrian OTP tidak tersedia'),
      );

      // Action & Assert
      await expect(controller.register(registerDto)).rejects.toThrow(
        ServiceUnavailableException,
      );
    });

    it('should propagate conflict when email is already used', async () => {
      // Arrange
      usecase.register.mockRejectedValue(
        new ConflictException('Email tidak tersedia'),
      );

      // Action & Assert
      await expect(controller.register(registerDto)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should propagate unauthorized when otp is wrong', async () => {
      // Arrange
      usecase.verifyRegister.mockRejectedValue(
        new UnauthorizedException('Otp tidak sesuai'),
      );

      // Action & Assert
      await expect(
        controller.verifyRegister({ email: 'maudy@test.id', otp: '000000' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should propagate unauthorized when credentials are wrong', async () => {
      // Arrange
      usecase.login.mockRejectedValue(
        new UnauthorizedException('Email atau password salah'),
      );

      // Action & Assert
      await expect(
        controller.login({
          email: 'maudy@test.id',
          password: 'password-salah',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should propagate unauthorized when refresh token is unknown', async () => {
      // Arrange
      usecase.refresh.mockRejectedValue(
        new UnauthorizedException('Refresh token tidak valid'),
      );
      usecase.logout.mockRejectedValue(new Error('DB putus'));

      // Action & Assert
      await expect(
        controller.refresh({ refreshToken: 'refresh-token-lama' }),
      ).rejects.toThrow(UnauthorizedException);
      await expect(
        controller.logout({ refreshToken: 'refresh-token-lama' }),
      ).rejects.toThrow('DB putus');
    });

    it('should propagate throttle error when forgot password is too often', async () => {
      // Arrange
      usecase.requestForgotPassword.mockRejectedValue(
        new HttpException('Terlalu banyak permintaan', 429),
      );

      // Action & Assert
      await expect(
        controller.forgetPassword({ email: 'maudy@test.id' }),
      ).rejects.toThrow(HttpException);
    });

    it('should propagate not found and bad request on reset password', async () => {
      // Arrange
      usecase.resetPassword.mockRejectedValue(
        new NotFoundException('Pengguna tidak ditemukan'),
      );

      // Action & Assert
      await expect(
        controller.resetPassword({
          email: 'maudy@test.id',
          otp: '223323',
          new_password: 'password2',
        }),
      ).rejects.toThrow(NotFoundException);

      // Arrange
      usecase.resetPassword.mockRejectedValue(
        new BadRequestException('Otp sudah kedaluwarsa'),
      );

      // Action & Assert
      await expect(
        controller.resetPassword({
          email: 'maudy@test.id',
          otp: '223323',
          new_password: 'password2',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
