import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from './schemas/user.schema';
import { AuthCredentialsDto } from './dto/auth-credentials.dto';
import { ConfigService } from '@nestjs/config';
import { UserDto } from './dto/user.dto';
import { UserRole } from './enums/user-role.enum';


@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async register(userDto: UserDto): Promise<{ accessToken: string }> {
    const { email, password, name } = userDto;

    const foundUser = await this.userModel.findOne({ email });
    if (foundUser) {
      throw new ConflictException('Email already exists');
    }

    // Hash the password
    const salt = await bcrypt.genSalt();
    const passwordHash = await bcrypt.hash(password, salt);

    const role = UserRole.VIEW_ONLY; // Default role, can be changed later
    // Create a new user
    const user = new this.userModel({ email, passwordHash, name, role });

    try {
      await user.save();
    } catch (error) {
      if (error.code === 11000) { // Duplicate email
        throw new ConflictException('Email already exists');
      }
      throw error;
    }

    // Generate and return the JWT token
    const expiresIn = this.configService.get<string>('JWT_EXPIRATION') || '60m';
    const payload = { email, role };
    const accessToken = this.jwtService.sign(payload, { expiresIn });

    return { accessToken };
  }

  async login(authCredentialsDto: AuthCredentialsDto): Promise<{ accessToken: string }> {
    const { email, password } = authCredentialsDto;

    // 1. Find the user by email
    const user = await this.userModel.findOne({ email });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // 2. Check if the provided password is correct
    const isPasswordMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // 3. If credentials are valid, generate and return a new token
    const expiresIn = this.configService.get<string>('JWT_EXPIRATION') || '60m';
    const payload = { email: user.email, role: user.role };
    const accessToken = this.jwtService.sign(payload, { expiresIn });

    return { accessToken };
  }
}