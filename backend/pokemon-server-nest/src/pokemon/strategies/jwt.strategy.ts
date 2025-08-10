import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-custom';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  private authUrl: string;

  constructor(
    private configService: ConfigService,
    private httpService: HttpService,
  ) {
    super();
    this.authUrl = this.configService.get<string>('AUTH_SERVER') || '';
  }

  async validate(req: any): Promise<any> {
    const authHeader = req.headers['authorization'];
    
    try {
      const authApiUrl = `${this.authUrl}/auth/profile`;
      const response = await firstValueFrom(
        this.httpService.get(authApiUrl, {
          headers: { Authorization: authHeader || '', },
        }),
      );

      console.log('User data retrieved from Auth service:', response.data.user);
      return response.data.user; // return user data from Auth service
    } catch (err) {
      if (err.code == 401 || err.response?.status == 401) {
        throw new UnauthorizedException(err.response?.data || 'Unauthorized access');
      }
      throw new UnauthorizedException('Invalid token or user not found');
    }
  }
}