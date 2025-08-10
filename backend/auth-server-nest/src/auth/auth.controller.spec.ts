import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthCredentialsDto } from './dto/auth-credentials.dto';
import { UserDto } from './dto/user.dto';
import { UserRole } from './enums/user-role.enum';
import { ConflictException, UnauthorizedException } from '@nestjs/common';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  const mockAuthService = {
    register: jest.fn(),
    login: jest.fn(),
  };

  const mockUser = {
    email: 'test@example.com',
    name: 'Test User',
    role: UserRole.VIEW_ONLY,
  };

  const mockToken = { accessToken: 'mock-jwt-token' };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const userDto: UserDto = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
      };

      mockAuthService.register.mockResolvedValue(mockToken);

      const result = await controller.register(userDto);

      expect(authService.register).toHaveBeenCalledWith(userDto);
      expect(result).toEqual(mockToken);
    });

    it('should handle registration errors', async () => {
      const userDto: UserDto = {
        email: 'existing@example.com',
        password: 'password123',
        name: 'Test User',
      };

      mockAuthService.register.mockRejectedValue(new ConflictException('Email already exists'));

      await expect(controller.register(userDto)).rejects.toThrow(ConflictException);
      expect(authService.register).toHaveBeenCalledWith(userDto);
    });
  });

  describe('login', () => {
    it('should login user successfully', async () => {
      const authCredentialsDto: AuthCredentialsDto = {
        email: 'test@example.com',
        password: 'password123',
      };

      mockAuthService.login.mockResolvedValue(mockToken);

      const result = await controller.login(authCredentialsDto);

      expect(authService.login).toHaveBeenCalledWith(authCredentialsDto);
      expect(result).toEqual(mockToken);
    });

    it('should handle login errors', async () => {
      const authCredentialsDto: AuthCredentialsDto = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      mockAuthService.login.mockRejectedValue(new UnauthorizedException('Invalid credentials'));

      await expect(controller.login(authCredentialsDto)).rejects.toThrow(UnauthorizedException);
      expect(authService.login).toHaveBeenCalledWith(authCredentialsDto);
    });
  });

  describe('getProfile', () => {
    it('should return user profile successfully', () => {
      const mockRequest = {
        user: mockUser,
      };

      const result = controller.getProfile(mockRequest);

      expect(result).toEqual({
        message: 'Successfully accessed protected route!',
        user: mockUser,
      });
    });

    it('should handle request without user', () => {
      const mockRequest = {};

      const result = controller.getProfile(mockRequest);

      expect(result).toEqual({
        message: 'Successfully accessed protected route!',
        user: undefined,
      });
    });
  });
});
