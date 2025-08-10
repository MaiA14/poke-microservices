import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './schemas/user.schema';
import { AuthCredentialsDto } from './dto/auth-credentials.dto';
import { UserDto } from './dto/user.dto';
import { UserRole } from './enums/user-role.enum';
import { ConflictException, UnauthorizedException } from '@nestjs/common';

// Mock bcrypt module
jest.mock('bcrypt', () => ({
  genSalt: jest.fn(),
  hash: jest.fn(),
  compare: jest.fn(),
}));

import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let service: AuthService;
  let userModel: Model<User>;
  let jwtService: JwtService;
  let configService: ConfigService;

  const mockUser = {
    email: 'test@example.com',
    name: 'Test User',
    role: UserRole.VIEW_ONLY,
    passwordHash: 'hashedPassword123',
    save: jest.fn(),
  };

  // Create a mock class for the userModel
  const MockUserModel = jest.fn().mockImplementation(() => mockUser) as any;
  MockUserModel.findOne = jest.fn();

  const mockJwtService = {
    sign: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  const mockToken = 'mock-jwt-token';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getModelToken(User.name),
          useValue: MockUserModel,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    userModel = module.get<Model<User>>(getModelToken(User.name));
    jwtService = module.get<JwtService>(JwtService);
    configService = module.get<ConfigService>(ConfigService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    const userDto: UserDto = {
      email: 'test@example.com',
      password: 'password123',
      name: 'Test User',
    };

    beforeEach(() => {
      mockConfigService.get.mockReturnValue('60m');
      mockJwtService.sign.mockReturnValue(mockToken);
    });

    it('should register a new user successfully', async () => {
      MockUserModel.findOne.mockResolvedValue(null);
      mockUser.save.mockResolvedValue(mockUser);

      (bcrypt.genSalt as jest.Mock).mockResolvedValue('salt');
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword');

      const result = await service.register(userDto);

      expect(MockUserModel.findOne).toHaveBeenCalledWith({ email: userDto.email });
      expect(bcrypt.genSalt).toHaveBeenCalled();
      expect(bcrypt.hash).toHaveBeenCalledWith(userDto.password, 'salt');
      expect(MockUserModel).toHaveBeenCalledWith({
        email: userDto.email,
        passwordHash: 'hashedPassword',
        name: userDto.name,
        role: UserRole.VIEW_ONLY,
      });
      expect(mockUser.save).toHaveBeenCalled();
      expect(mockJwtService.sign).toHaveBeenCalledWith(
        { email: userDto.email, role: UserRole.VIEW_ONLY },
        { expiresIn: '60m' }
      );
      expect(result).toEqual({ accessToken: mockToken });
    });

    it('should throw ConflictException if email already exists', async () => {
      MockUserModel.findOne.mockResolvedValue(mockUser);

      await expect(service.register(userDto)).rejects.toThrow(ConflictException);
      expect(MockUserModel.findOne).toHaveBeenCalledWith({ email: userDto.email });
    });

    it('should handle duplicate email error from database', async () => {
      MockUserModel.findOne.mockResolvedValue(null);
      mockUser.save.mockRejectedValue({ code: 11000 });

      await expect(service.register(userDto)).rejects.toThrow(ConflictException);
    });

    it('should handle other database errors', async () => {
      MockUserModel.findOne.mockResolvedValue(null);
      const dbError = new Error('Database connection failed');
      mockUser.save.mockRejectedValue(dbError);

      await expect(service.register(userDto)).rejects.toThrow(dbError);
    });

    it('should use default JWT expiration if not configured', async () => {
      MockUserModel.findOne.mockResolvedValue(null);
      mockUser.save.mockResolvedValue(mockUser);
      mockConfigService.get.mockReturnValue(null);

      (bcrypt.genSalt as jest.Mock).mockResolvedValue('salt');
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword');

      await service.register(userDto);

      expect(mockJwtService.sign).toHaveBeenCalledWith(
        { email: userDto.email, role: UserRole.VIEW_ONLY },
        { expiresIn: '60m' }
      );
    });
  });

  describe('login', () => {
    const authCredentialsDto: AuthCredentialsDto = {
      email: 'test@example.com',
      password: 'password123',
    };

    beforeEach(() => {
      mockConfigService.get.mockReturnValue('60m');
      mockJwtService.sign.mockReturnValue(mockToken);
    });

    it('should login user successfully with valid credentials', async () => {
      MockUserModel.findOne.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await service.login(authCredentialsDto);

      expect(MockUserModel.findOne).toHaveBeenCalledWith({ email: authCredentialsDto.email });
      expect(bcrypt.compare).toHaveBeenCalledWith(authCredentialsDto.password, mockUser.passwordHash);
      expect(mockJwtService.sign).toHaveBeenCalledWith(
        { email: mockUser.email, role: mockUser.role },
        { expiresIn: '60m' }
      );
      expect(result).toEqual({ accessToken: mockToken });
    });

    it('should throw UnauthorizedException if user not found', async () => {
      MockUserModel.findOne.mockResolvedValue(null);

      await expect(service.login(authCredentialsDto)).rejects.toThrow(UnauthorizedException);
      expect(MockUserModel.findOne).toHaveBeenCalledWith({ email: authCredentialsDto.email });
    });

    it('should throw UnauthorizedException if password is incorrect', async () => {
      MockUserModel.findOne.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(service.login(authCredentialsDto)).rejects.toThrow(UnauthorizedException);
      expect(bcrypt.compare).toHaveBeenCalledWith(authCredentialsDto.password, mockUser.passwordHash);
    });

    it('should use default JWT expiration if not configured', async () => {
      MockUserModel.findOne.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      mockConfigService.get.mockReturnValue(null);

      await service.login(authCredentialsDto);

      expect(mockJwtService.sign).toHaveBeenCalledWith(
        { email: mockUser.email, role: mockUser.role },
        { expiresIn: '60m' }
      );
    });
  });
});
