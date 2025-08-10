import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { User, CreateUserDto, LoginDto, AuthResponse, ProfileResponse } from '../models/user.model';
import { UserRole } from '../models/user-role.enum';
import { RuntimeEnvService } from './runtime-env.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private env: RuntimeEnvService
  ) {
    this.loadUserFromStorage();
  }

  register(userData: CreateUserDto): Observable<AuthResponse> {
    const apiUrl = this.env.getAuthApiUrl();
    return this.http.post<AuthResponse>(`${apiUrl}/register`, userData)
      .pipe(
        tap(response => this.handleAuthResponse(response))
      );
  }

  login(credentials: LoginDto): Observable<AuthResponse> {
    const apiUrl = this.env.getAuthApiUrl();
    return this.http.post<AuthResponse>(`${apiUrl}/login`, credentials)
      .pipe(
        tap(response => this.handleAuthResponse(response))
      );
  }

  getProfile(): Observable<ProfileResponse> {
    const apiUrl = this.env.getAuthApiUrl();
    return this.http.get<ProfileResponse>(`${apiUrl}/profile`);
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUserSubject.next(null);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  private handleAuthResponse(response: AuthResponse): void {
    localStorage.setItem('token', response.accessToken);
    // Try to get user profile if token is available
    if (response.accessToken) {
      this.loadUserProfile();
    }
  }

  private loadUserProfile(): void {
    this.getProfile().subscribe({
      next: (profileResponse) => {
        const user: User = {
          email: profileResponse.user.email,
          name: profileResponse.user.name,
          role: profileResponse.user.role
        };
        localStorage.setItem('user', JSON.stringify(user));
        this.currentUserSubject.next(user);
      },
      error: (error) => {
        console.error('Failed to load user profile:', error);
        // Create a minimal user object if profile loading fails
        const user: User = {
          email: 'user@example.com',
          name: 'User',
          role: UserRole.VIEW_ONLY
        };
        localStorage.setItem('user', JSON.stringify(user));
        this.currentUserSubject.next(user);
      }
    });
  }

  private loadUserFromStorage(): void {
    const userStr = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (userStr && token) {
      const user = JSON.parse(userStr);
      this.currentUserSubject.next(user);
    }
  }
} 