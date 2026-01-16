// Path: src/app/features/auth/services/auth.service.ts

import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { Router } from '@angular/router';
import { JwtHelperService } from '@auth0/angular-jwt';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  expiresIn: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = 'http://localhost:7070/auth';
  private readonly TOKEN_KEY = 'auth_token';
  private readonly TOKEN_EXPIRY_KEY = 'token_expiry';
  private jwtHelper = new JwtHelperService();

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    if (this.isBrowser()) {
      this.isAuthenticatedSubject.next(this.hasValidToken());
      this.checkTokenExpiry();
    }
  }

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/login`, credentials)
      .pipe(
        tap(response => this.handleAuthentication(response))
      );
  }

  private handleAuthentication(response: AuthResponse): void {
    if (this.isBrowser()) {
      const expiryTime = Date.now() + response.expiresIn;
      localStorage.setItem(this.TOKEN_KEY, response.token);
      localStorage.setItem(this.TOKEN_EXPIRY_KEY, expiryTime.toString());
      this.isAuthenticatedSubject.next(true);
    }
  }

  logout(): void {
    if (this.isBrowser()) {
      localStorage.removeItem(this.TOKEN_KEY);
      localStorage.removeItem(this.TOKEN_EXPIRY_KEY);
    }
    this.isAuthenticatedSubject.next(false);
    this.router.navigate(['/auth/login']);
  }

  getToken(): string | null {
    if (!this.isBrowser()) return null;
    
    if (this.isTokenExpired()) {
      this.logout();
      return null;
    }
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private hasValidToken(): boolean {
    return !!this.getToken() && !this.isTokenExpired();
  }

  private isTokenExpired(): boolean {
    if (!this.isBrowser()) return true;

    const expiry = localStorage.getItem(this.TOKEN_EXPIRY_KEY);
    if (!expiry) return true;
    return Date.now() > parseInt(expiry);
  }

  private checkTokenExpiry(): void {
    if (!this.isBrowser()) return;

    setInterval(() => {
      if (this.isTokenExpired() && this.isAuthenticatedSubject.value) {
        this.logout();
      }
    }, 60000); // Check every minute
  }

  getUserRoles(): string[] {
    const token = this.getToken();
    if (!token) return [];
    try {
      const decodedToken = this.jwtHelper.decodeToken(token);
      // Adjust based on your actual token structure (e.g., 'roles', 'authorities', 'realm_access.roles')
      return decodedToken.roles || decodedToken.authorities || []; 
    } catch (error) {
      console.error('Error decoding token', error);
      return [];
    }
  }

  hasRole(role: string): boolean {
    const roles = this.getUserRoles();
    return roles.includes(role);
  }
}
