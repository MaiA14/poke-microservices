import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class RuntimeEnvService {
  private env: { [key: string]: string } = {};

  constructor() {
    this.loadEnvironment();
  }

  private loadEnvironment(): void {
    // Check if we have runtime environment variables
    if (typeof (window as any).__env !== 'undefined') {
      this.env = (window as any).__env;
    } else {
      // Fallback to default values
      this.env = {
        AUTH_SERVER: 'http://localhost:9896',
        POKEMON_SERVER: 'http://localhost:9899'
      };
    }
  }

  get(key: string): string {
    return this.env[key] || '';
  }

  getAuthApiUrl(): string {
    return `${this.get('AUTH_SERVER')}/auth`;
  }

  getPokemonApiUrl(): string {
    return `${this.get('POKEMON_SERVER')}/api`;
  }
} 