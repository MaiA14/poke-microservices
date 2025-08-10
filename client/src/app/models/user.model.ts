import { UserRole } from './user-role.enum';

export interface User {
  _id?: string;
  email: string;
  name: string;
  role?: UserRole;
  passwordHash?: string;
}

export interface CreateUserDto {
  email: string;
  password: string;
  name: string;
  role?: UserRole;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
}

export interface ProfileResponse {
  message: string;
  user: {
    email: string;
    name: string;
    role: UserRole;
  };
} 