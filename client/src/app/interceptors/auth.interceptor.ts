import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const token = this.authService.getToken();
    
    if (token) {
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          // Only redirect to login for non-GET requests or specific endpoints that require authentication
          const url = request.url;
          const isPokemonGetRequest = request.method === 'GET' && (url.includes('/pokemons') || url.includes('pokemon'));
          
          // For GET requests to pokemon endpoints, don't redirect - let the component handle the error
          if (!isPokemonGetRequest) {
            this.authService.logout();
            this.router.navigate(['/login']);
          }
          // For pokemon requests, just pass the error through to let the component handle it
        }
        return throwError(() => error);
      })
    );
  }
} 