import { Injectable, InternalServerErrorException, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../schemas/user.schema';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private configService: ConfigService,
    // 1. Inject the Mongoose User model
    @InjectModel(User.name) private userModel: Model<User>,
  ) {
    const jwtSecret = configService.get<string>('JWT_SECRET');

    if (!jwtSecret) {
      throw new InternalServerErrorException('JWT_SECRET environment variable not set.');
    }

    const customJwtExtractor = (req) => {
      const token = ExtractJwt.fromAuthHeaderAsBearerToken()(req);
      if (!token) {
        throw new UnauthorizedException({
          message: 'User not found or token is invalid.',
          redirectUrl: configService.get<string>('AUTH_DASHBOARD'),
        });
      }
      return token;
    };

    super({
      jwtFromRequest: customJwtExtractor,
      ignoreExpiration: true,
      secretOrKey: jwtSecret,
    });
  }

  // 2. Update the validate method to be async and query the database
  async validate(payload: { email: string, exp?: number }): Promise<User> {
    const now = Math.floor(Date.now() / 1000);
    console.log('Validating JWT payload:', payload, now);
    if (payload.exp && payload.exp < now) {
      throw new UnauthorizedException({
        message: 'Token expired.',
        redirectUrl: this.configService.get<string>('AUTH_DASHBOARD'),
      });
    }

    const { email } = payload;
    const user = await this.userModel.findOne({ email });

    // 3. If no user is found with that email, the token is invalid
    if (!user) {
      throw new UnauthorizedException({
        message:'User not found or token is invalid.',
        redirectUrl: this.configService.get<string>('AUTH_DASHBOARD'),
      });
    }

    // 4. If the user is found, return the user object.
    // NestJS will attach this to the request object (e.g., req.user).
    return user;
  }
}