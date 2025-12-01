import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { ZohoToken } from '../models/zoho-analitycs.models';

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  api_domain: string;
  token_type: string;
  expires_in: number;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = 'http://localhost:5025/api/auth'; // Adjust port if needed

  checkAuth(): Observable<ZohoToken> {
    return this.http.get<ZohoToken>(`${this.apiUrl}/check`).pipe(
      tap(() => {
        this.setStatus('success');
      })
    );
  }

  login() {
    this.http.get<{ url: string }>(`${this.apiUrl}/authorize`).subscribe((response) => {
      window.location.href = response.url;
    });
  }

  setStatus(status: 'success' | 'failure') {
    localStorage.setItem('zoho_status', status);
  }

  getStatus(): string | null {
    return localStorage.getItem('zoho_status');
  }

  isAuthenticated(): boolean {
    return !!this.getStatus();
  }

  logout() {
    this.http.post(`${this.apiUrl}/logout`, {}).subscribe({
      next: () => {
        localStorage.removeItem('zoho_status');
        this.router.navigate(['/login']);
      },
    });
  }
}
