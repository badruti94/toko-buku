import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  HttpException,
  Logger,
  ServiceUnavailableException,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthUseCase } from '../auth.usecase';
import { AbstractUserRepository } from 'src/Domains/repositories/user.repository';
import { PasswordHash } from 'src/Aplications/security/password-hash';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import {
  ForgetPasswordDto,
  LoginDto,
  LoginResponseDto,
  RefreshDto,
  RegisterDto,
  ResetPasswordDto,
  VerifyRegisterDto,
  VerifyRegisterResponseDto,
} from 'src/Aplications/dto/auth.dto';
import { User } from 'src/Domains/entities/user.entity';
import { AbstractRefreshRepository } from 'src/Domains/repositories/refresh.repository';
import { of, throwError } from 'rxjs';

describe('AuthUseCase', () => {
  const mockUserRepository = {
    verifyUserByEmail: jest.fn(),
    getByEmail: jest.fn(),
    create: jest.fn(),
    updatePasswordByEmail: jest.fn(),
  };
  const mockRefreshRepository = {
    verify: jest.fn(),
    add: jest.fn(),
    delete: jest.fn(),
    deleteExpired: jest.fn().mockResolvedValue(0),
  };
  const mockPasswordHash = {
    hash: jest.fn(),
    compare: jest.fn(),
  };
  const mockJwtService = {
    sign: jest.fn(),
    verify: jest.fn(),
    decode: jest.fn(),
  };
  const mockConfigService = {
    get: jest.fn(),
  };
  const mockCacheManager = {
    set: jest.fn(),
    get: jest.fn(),
    del: jest.fn(),
  };
  const mockClient = {
    emit: jest.fn(),
  };

  let usecase: AuthUseCase;
  let userRepository: typeof mockUserRepository;
  let passwordHash: typeof mockPasswordHash;
  let cacheManager: typeof mockCacheManager;
  let client: typeof mockClient;
  let jwtService: typeof mockJwtService;
  let configService: typeof mockConfigService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthUseCase,
        {
          provide: AbstractUserRepository,
          useValue: mockUserRepository,
        },
        {
          provide: AbstractRefreshRepository,
          useValue: mockRefreshRepository,
        },
        {
          provide: PasswordHash,
          useValue: mockPasswordHash,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: CACHE_MANAGER,
          useValue: mockCacheManager,
        },
        {
          provide: 'OTP_SERVICE',
          useValue: mockClient,
        },
      ],
    }).compile();

    usecase = module.get<AuthUseCase>(AuthUseCase);
    userRepository = module.get(AbstractUserRepository);
    passwordHash = module.get(PasswordHash);
    cacheManager = module.get(CACHE_MANAGER);
    client = module.get('OTP_SERVICE');
    jwtService = module.get(JwtService);
    configService = module.get(ConfigService);
  });

  describe('register', () => {
    it('should register user', async () => {
      // Arrange
      const registerDto: RegisterDto = {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        password: 'password1',
      };
      const user = new User();
      Object.assign(user, registerDto);

      userRepository.verifyUserByEmail.mockResolvedValue({});
      passwordHash.hash.mockResolvedValue('hash_password');
      cacheManager.set.mockResolvedValue({});
      client.emit.mockReturnValue(of({}));

      // Action
      const result = await usecase.register(registerDto);

      // Assert
      expect(result).toStrictEqual({ message: 'OTP Sent. Please check email' });
    });

    it('should fail when otp queue is down instead of pretending otp was sent', async () => {
      // Arrange
      jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);

      const registerDto: RegisterDto = {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        password: 'password1',
      };
      userRepository.verifyUserByEmail.mockResolvedValue({});
      passwordHash.hash.mockReturnValue('hash_password');
      cacheManager.get.mockResolvedValue(0);
      cacheManager.set.mockResolvedValue({});
      cacheManager.del.mockResolvedValue({});
      client.emit.mockReturnValue(throwError(() => new Error('broker mati')));

      // Action & Assert
      await expect(usecase.register(registerDto)).rejects.toThrow(
        ServiceUnavailableException,
      );
    });
  });

  describe('login', () => {
    it('should return login information', async () => {
      // Arrange
      const loginDto: LoginDto = {
        email: 'maudy@test.id',
        password: 'password1',
      };

      const payloadUser: object = {
        id: 1,
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        password: 'password1',
        role: 'user',
      };
      const user = new User();
      Object.assign(user, payloadUser);

      const loginReponseDto = new LoginResponseDto({
        ...user,
        token: 'access.token',
        refreshToken: 'refresh.token',
      });

      userRepository.getByEmail.mockResolvedValue(user);
      configService.get.mockImplementation((key: string) =>
        key === 'REFRESH_TOKEN_SECRET' ? 'refresh_secret' : '1h',
      );
      jwtService.sign.mockImplementation(
        (_payload: object, options?: object) =>
          options ? 'refresh.token' : 'access.token',
      );
      jwtService.decode.mockReturnValue({
        exp: Math.floor(Date.now() / 1000) + 3600,
      });

      // Action
      const result = await usecase.login(loginDto);

      // Assert
      expect(jwtService.sign).toHaveBeenCalledWith({
        sub: user.id,
        role: user.role,
      });
      expect(jwtService.sign).toHaveBeenCalledWith(
        { sub: user.id, role: user.role, jti: expect.any(String) as string },
        { secret: 'refresh_secret', expiresIn: '1h' },
      );
      expect(jwtService.decode).toHaveBeenCalledWith('refresh.token');
      expect(result).toStrictEqual(loginReponseDto);
    });
  });
  describe('refresh', () => {
    it('should return new token and rotated refreshToken', async () => {
      // Arrange
      const refreshDto: RefreshDto = {
        refreshToken: 'refresh_token',
      };

      configService.get.mockReturnValue('secret');
      jwtService.verify.mockReturnValue({ sub: 1, role: 'user' });
      jwtService.sign.mockReturnValue('token');
      jwtService.decode.mockReturnValue({
        exp: Math.floor(Date.now() / 1000) + 3600,
      });

      // Action
      const result = await usecase.refresh(refreshDto);

      // Assert
      expect(result).toStrictEqual({ token: 'token', refreshToken: 'token' });
      expect(mockRefreshRepository.verify).toHaveBeenCalledWith(
        'refresh_token',
      );
      expect(jwtService.verify.mock.invocationCallOrder[0]).toBeLessThan(
        mockRefreshRepository.verify.mock.invocationCallOrder[0],
      );
      expect(mockRefreshRepository.delete).toHaveBeenCalledWith(
        'refresh_token',
      );
    });

    it('should reject and keep token when refresh token is unknown', async () => {
      // Arrange
      const refreshDto: RefreshDto = {
        refreshToken: 'refresh_token_lama',
      };
      jwtService.verify.mockReturnValue({ sub: 1, role: 'user' });
      mockRefreshRepository.verify.mockRejectedValue(
        new UnauthorizedException('Refresh token tidak ditemukan'),
      );

      // Action & Assert
      await expect(usecase.refresh(refreshDto)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(mockRefreshRepository.delete).not.toHaveBeenCalled();
    });

    it('should propagate a database failure instead of masking it as 401', async () => {
      // Arrange
      const refreshDto: RefreshDto = {
        refreshToken: 'refresh_token',
      };
      jwtService.verify.mockReturnValue({ sub: 1, role: 'user' });
      mockRefreshRepository.verify.mockRejectedValue(new Error('db down'));

      // Action & Assert
      await expect(usecase.refresh(refreshDto)).rejects.toThrow('db down');
      await expect(usecase.refresh(refreshDto)).rejects.not.toBeInstanceOf(
        UnauthorizedException,
      );
      expect(mockRefreshRepository.delete).not.toHaveBeenCalled();
    });

    it('should reject a bad signature without touching the database', async () => {
      // Arrange
      const refreshDto: RefreshDto = {
        refreshToken: 'refresh_token',
      };
      jwtService.verify.mockImplementation(() => {
        throw new Error('invalid signature');
      });

      // Action & Assert
      await expect(usecase.refresh(refreshDto)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
      expect(mockRefreshRepository.verify).not.toHaveBeenCalled();
      expect(mockRefreshRepository.delete).not.toHaveBeenCalled();
    });
  });
  describe('verifyRegister', () => {
    it('should return new user', async () => {
      // Arrange
      const verifyRegisterDto: VerifyRegisterDto = {
        email: 'maudy@test.id',
        otp: '223323',
      };

      const payloadUser: object = {
        id: 1,
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        password: 'password1',
        role: 'user',
      };
      const user = new User();
      Object.assign(user, payloadUser);

      const verifyRegisterResponseDto = new VerifyRegisterResponseDto(user);

      cacheManager.get.mockResolvedValue({ user, otp: '223323' });
      cacheManager.del.mockResolvedValue({});
      userRepository.create.mockResolvedValue(user);

      // Action
      const result = await usecase.verifyRegister(verifyRegisterDto);

      // Assert
      expect(result).toStrictEqual(verifyRegisterResponseDto);
    });

    it('should reject wrong otp and count the failed attempt', async () => {
      // Arrange
      const verifyRegisterDto: VerifyRegisterDto = {
        email: 'maudy@test.id',
        otp: '999999',
      };
      cacheManager.get.mockImplementation((key: string) =>
        key.startsWith('otp:register:')
          ? Promise.resolve({ user: new User(), otp: '223323' })
          : Promise.resolve(0),
      );
      cacheManager.set.mockResolvedValue({});

      // Action & Assert
      await expect(usecase.verifyRegister(verifyRegisterDto)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(cacheManager.set).toHaveBeenCalledWith(
        'otp:failed:maudy@test.id',
        1,
        15 * 60 * 1000,
      );
      expect(userRepository.create).not.toHaveBeenCalled();
    });

    it('should tell when otp attempts are already locked', async () => {
      // Arrange
      const verifyRegisterDto: VerifyRegisterDto = {
        email: 'maudy@test.id',
        otp: '223323',
      };
      cacheManager.get.mockResolvedValue(5);

      // Action & Assert
      await expect(usecase.verifyRegister(verifyRegisterDto)).rejects.toThrow(
        HttpException,
      );
      expect(userRepository.create).not.toHaveBeenCalled();
    });

    it('should lock otp after the fifth wrong attempt', async () => {
      // Arrange
      const verifyRegisterDto: VerifyRegisterDto = {
        email: 'maudy@test.id',
        otp: '999999',
      };
      cacheManager.get.mockImplementation((key: string) =>
        key.startsWith('otp:register:')
          ? Promise.resolve({ user: new User(), otp: '223323' })
          : Promise.resolve(4),
      );
      cacheManager.set.mockResolvedValue({});

      // Action & Assert
      await expect(usecase.verifyRegister(verifyRegisterDto)).rejects.toThrow(
        HttpException,
      );
      expect(cacheManager.set).toHaveBeenCalledWith(
        'otp:failed:maudy@test.id',
        5,
        15 * 60 * 1000,
      );
    });
  });

  describe('requestForgotPassword', () => {
    it('should send reset password otp to queue', async () => {
      // Arrange
      const forgetPasswordDto: ForgetPasswordDto = {
        email: 'maudy@test.id',
      };
      const user = new User();
      Object.assign(user, {
        id: 'user-123',
        email: 'maudy@test.id',
        role: 'user',
      });

      cacheManager.get.mockResolvedValue(0);
      cacheManager.set.mockResolvedValue({});
      cacheManager.del.mockResolvedValue({});
      userRepository.getByEmail.mockResolvedValue(user);
      client.emit.mockReturnValue(of({}));

      // Action
      const result = await usecase.requestForgotPassword(forgetPasswordDto);

      // Assert
      expect(userRepository.getByEmail).toHaveBeenCalledWith(
        forgetPasswordDto.email,
      );
      expect(cacheManager.set).toHaveBeenCalledWith(
        `otp:forgot:${user.email}`,
        expect.objectContaining({ otp: expect.any(String) as string }),
        5 * 60 * 1000,
      );
      expect(client.emit).toHaveBeenCalledWith(
        'otp.email',
        expect.objectContaining({ email: user.email }),
      );
      expect(result).toStrictEqual({ message: 'OTP Sent. Please check email' });
    });

    it('should not ask otp more often than the limit allows', async () => {
      // Arrange
      const forgetPasswordDto: ForgetPasswordDto = {
        email: 'maudy@test.id',
      };
      cacheManager.get.mockResolvedValue(5);

      // Action & Assert
      await expect(
        usecase.requestForgotPassword(forgetPasswordDto),
      ).rejects.toThrow(HttpException);
      expect(userRepository.getByEmail).not.toHaveBeenCalled();
    });
  });

  describe('resetPassword', () => {
    it('should update password when otp is correct', async () => {
      // Arrange
      const resetPasswordDto: ResetPasswordDto = {
        email: 'maudy@test.id',
        otp: '223323',
        new_password: 'password2',
      };
      cacheManager.get.mockImplementation((key: string) =>
        key.startsWith('otp:forgot:')
          ? Promise.resolve({ otp: '223323' })
          : Promise.resolve(0),
      );
      cacheManager.del.mockResolvedValue({});
      passwordHash.hash.mockReturnValue('hash_password2');
      userRepository.updatePasswordByEmail.mockResolvedValue({});

      // Action
      const result = await usecase.resetPassword(resetPasswordDto);

      // Assert
      expect(passwordHash.hash).toHaveBeenCalledWith('password2');
      expect(userRepository.updatePasswordByEmail).toHaveBeenCalledWith(
        'maudy@test.id',
        'hash_password2',
      );
      expect(cacheManager.del).toHaveBeenCalledWith('otp:forgot:maudy@test.id');
      expect(result).toStrictEqual({
        message: 'Password updated successfully',
      });
    });

    it('should reject when otp is already expired', async () => {
      // Arrange
      const resetPasswordDto: ResetPasswordDto = {
        email: 'maudy@test.id',
        otp: '223323',
        new_password: 'password2',
      };
      cacheManager.get.mockResolvedValue(undefined);

      // Action & Assert
      await expect(usecase.resetPassword(resetPasswordDto)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(userRepository.updatePasswordByEmail).not.toHaveBeenCalled();
    });

    it('should reject wrong otp', async () => {
      // Arrange
      const resetPasswordDto: ResetPasswordDto = {
        email: 'maudy@test.id',
        otp: '999999',
        new_password: 'password2',
      };
      cacheManager.get.mockImplementation((key: string) =>
        key.startsWith('otp:forgot:')
          ? Promise.resolve({ otp: '223323' })
          : Promise.resolve(0),
      );
      cacheManager.set.mockResolvedValue({});

      // Action & Assert
      await expect(usecase.resetPassword(resetPasswordDto)).rejects.toThrow(
        BadRequestException,
      );
      expect(userRepository.updatePasswordByEmail).not.toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('should revoke refresh token', async () => {
      // Arrange
      const refreshDto: RefreshDto = {
        refreshToken: 'refresh_token',
      };
      mockRefreshRepository.delete.mockResolvedValue({});

      // Action
      const result = await usecase.logout(refreshDto);

      // Assert
      expect(mockRefreshRepository.delete).toHaveBeenCalledWith(
        'refresh_token',
      );
      expect(result).toStrictEqual({ message: 'User logout successfully' });
    });
  });

  describe('generateToken', () => {
    it('should sign access token with user id and role', () => {
      // Arrange
      const user = new User();
      Object.assign(user, { id: 'user-123', role: 'user' });
      jwtService.sign.mockReturnValue('access.token');

      // Action
      const token = usecase.generateToken(user);

      // Assert
      expect(jwtService.sign).toHaveBeenCalledWith({
        sub: 'user-123',
        role: 'user',
      });
      expect(token).toEqual('access.token');
    });
  });

  describe('genererateRefreshToken', () => {
    it('should sign refresh token with unique jti and refresh secret', () => {
      // Arrange
      configService.get.mockImplementation(
        (key: string, defaultValue?: string) =>
          key === 'REFRESH_TOKEN_SECRET' ? 'refresh_secret' : defaultValue,
      );
      jwtService.sign.mockReturnValue('refresh.token');

      // Action
      const token = usecase.genererateRefreshToken({
        id: 'user-123',
        role: 'user',
      });

      // Assert
      expect(jwtService.sign).toHaveBeenCalledWith(
        expect.objectContaining({ sub: 'user-123', role: 'user' }),
        { secret: 'refresh_secret', expiresIn: '7d' },
      );
      const signArgs = jwtService.sign.mock.calls as [[{ jti: string }]];
      expect(typeof signArgs[0][0].jti).toBe('string');
      expect(token).toEqual('refresh.token');
    });
  });

  describe('register (failed & data tersimpan)', () => {
    it('should propagate conflict when email is already registered', async () => {
      // Arrange
      const registerDto: RegisterDto = {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        password: 'password1',
      };
      cacheManager.get.mockResolvedValue(0);
      userRepository.verifyUserByEmail.mockRejectedValue(
        new ConflictException('Email tidak tersedia'),
      );

      // Action & Assert
      await expect(usecase.register(registerDto)).rejects.toThrow(
        ConflictException,
      );
      expect(cacheManager.set).not.toHaveBeenCalledWith(
        `otp:register:${registerDto.email}`,
        expect.anything(),
        expect.anything(),
      );
      expect(client.emit).not.toHaveBeenCalled();
    });

    it('should store hashed password and force role user', async () => {
      // Arrange
      const registerDto: RegisterDto = {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        password: 'password1',
      };
      cacheManager.get.mockResolvedValue(0);
      cacheManager.set.mockResolvedValue({});
      cacheManager.del.mockResolvedValue({});
      userRepository.verifyUserByEmail.mockResolvedValue({});
      passwordHash.hash.mockReturnValue('hash_password');
      client.emit.mockReturnValue(of({}));

      // Action
      await usecase.register(registerDto);

      // Assert
      expect(passwordHash.hash).toHaveBeenCalledWith('password1');
      const setList = cacheManager.set.mock.calls as [
        string,
        { user: User; otp: string },
        number,
      ][];
      const otpCall = setList.find(
        (call) => call[0] === `otp:register:${registerDto.email}`,
      );
      expect(otpCall).toBeDefined();
      expect(otpCall![2]).toEqual(5 * 60 * 1000);
      expect(otpCall![1].user.password).toEqual('hash_password');
      expect(otpCall![1].user.password).not.toEqual(registerDto.password);
      expect(otpCall![1].user.role).toEqual('user');
    });

    it('should ignore role sent by client', async () => {
      // Arrange
      const registerDto = {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        password: 'password1',
        role: 'admin',
      } as RegisterDto;
      cacheManager.get.mockResolvedValue(0);
      cacheManager.set.mockResolvedValue({});
      cacheManager.del.mockResolvedValue({});
      userRepository.verifyUserByEmail.mockResolvedValue({});
      passwordHash.hash.mockReturnValue('hash_password');
      client.emit.mockReturnValue(of({}));

      // Action
      await usecase.register(registerDto);

      // Assert
      const setList = cacheManager.set.mock.calls as [
        string,
        { user: User; otp: string },
        number,
      ][];
      const otpCall = setList.find(
        (call) => call[0] === `otp:register:${registerDto.email}`,
      );
      expect(otpCall![1].user.role).toEqual('user');
    });
  });

  describe('login (kredensial salah)', () => {
    it('should reject when password does not match', async () => {
      // Arrange
      const loginDto: LoginDto = {
        email: 'maudy@test.id',
        password: 'password-salah',
      };
      const user = new User();
      Object.assign(user, {
        id: 'user-123',
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        password: 'hash_password',
        role: 'user',
      });
      userRepository.getByEmail.mockResolvedValue(user);
      passwordHash.compare.mockImplementation(() => {
        throw new UnauthorizedException('invalid credentials');
      });

      // Action & Assert
      await expect(usecase.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(passwordHash.compare).toHaveBeenCalledWith(
        'password-salah',
        'hash_password',
      );
      expect(jwtService.sign).not.toHaveBeenCalled();
      expect(mockRefreshRepository.add).not.toHaveBeenCalled();
    });

    it('should reject when email is not registered', async () => {
      // Arrange
      const loginDto: LoginDto = {
        email: 'tidak-ada@test.id',
        password: 'password1',
      };
      userRepository.getByEmail.mockRejectedValue(
        new NotFoundException('Email tidak ditemukan'),
      );

      // Action & Assert
      await expect(usecase.login(loginDto)).rejects.toThrow(NotFoundException);
      expect(passwordHash.compare).not.toHaveBeenCalled();
    });
  });

  describe('verifyRegister (failed)', () => {
    it('should reject when otp cache is empty', async () => {
      // Arrange
      const verifyRegisterDto: VerifyRegisterDto = {
        email: 'maudy@test.id',
        otp: '223323',
      };
      cacheManager.get.mockResolvedValue(undefined);
      cacheManager.set.mockResolvedValue({});

      // Action & Assert
      await expect(usecase.verifyRegister(verifyRegisterDto)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(userRepository.create).not.toHaveBeenCalled();
    });

    it('should propagate error when user cannot be created', async () => {
      // Arrange
      const verifyRegisterDto: VerifyRegisterDto = {
        email: 'maudy@test.id',
        otp: '223323',
      };
      const user = new User();
      Object.assign(user, {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        role: 'user',
      });
      cacheManager.get.mockResolvedValue({ user, otp: '223323' });
      cacheManager.del.mockResolvedValue({});
      userRepository.create.mockRejectedValue(
        new ConflictException('Email tidak tersedia'),
      );

      // Action & Assert
      await expect(usecase.verifyRegister(verifyRegisterDto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('resetPassword (failed)', () => {
    it('should propagate error and keep otp when password cannot be updated', async () => {
      // Arrange
      const resetPasswordDto: ResetPasswordDto = {
        email: 'maudy@test.id',
        otp: '223323',
        new_password: 'password2',
      };
      cacheManager.get.mockImplementation((key: string) =>
        key.startsWith('otp:forgot:')
          ? Promise.resolve({ otp: '223323' })
          : Promise.resolve(0),
      );
      passwordHash.hash.mockReturnValue('hash_password2');
      userRepository.updatePasswordByEmail.mockRejectedValue(
        new NotFoundException('Pengguna tidak ditemukan'),
      );

      // Action & Assert
      await expect(usecase.resetPassword(resetPasswordDto)).rejects.toThrow(
        NotFoundException,
      );
      expect(cacheManager.del).not.toHaveBeenCalledWith(
        'otp:forgot:maudy@test.id',
      );
    });
  });

  describe('logout (failed)', () => {
    it('should propagate error when refresh token cannot be revoked', async () => {
      // Arrange
      const refreshDto: RefreshDto = {
        refreshToken: 'refresh_token',
      };
      mockRefreshRepository.delete.mockRejectedValue(new Error('DB putus'));

      // Action & Assert
      await expect(usecase.logout(refreshDto)).rejects.toThrow('DB putus');
    });
  });
});
