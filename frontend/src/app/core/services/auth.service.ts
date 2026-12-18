import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, User, UserRole } from '../models/eventify.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenKey = 'eventify_token';
  private readonly userKey = 'eventify_user';

  private userSignal = signal<User | null>(this.loadStoredUser());

  readonly currentUser = computed(() => this.userSignal());
  readonly isLoggedIn = computed(() => Boolean(this.userSignal() && this.getToken()));
  readonly userRole = computed<UserRole | null>(() => this.userSignal()?.role ?? null);

  constructor(private http: HttpClient, private router: Router) {}

  private loadStoredUser(): User | null {
    try {
      const raw = localStorage.getItem(this.userKey);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  register(payload: {
    name: string;
    email: string;
    password: string;
    role: 'participant' | 'organizer';
    phone?: string;
    organizationName?: string;
  }) {
    return this.http
      .post<ApiResponse<{ token: string; user: User }>>(`${environment.apiUrl}/auth/register`, payload)
      .pipe(tap((res) => this.persistSession(res.data.token, res.data.user)));
  }

  login(payload: { email: string; password: string }) {
    return this.http
      .post<ApiResponse<{ token: string; user: User }>>(`${environment.apiUrl}/auth/login`, payload)
      .pipe(tap((res) => this.persistSession(res.data.token, res.data.user)));
  }

  refreshProfile() {
    return this.http.get<ApiResponse<User>>(`${environment.apiUrl}/auth/me`).pipe(
      tap((res) => {
        localStorage.setItem(this.userKey, JSON.stringify(res.data));
        this.userSignal.set(res.data);
      })
    );
  }

  updateProfile(payload: { name?: string; phone?: string; organizationName?: string; bio?: string }) {
    return this.http.put<ApiResponse<User>>(`${environment.apiUrl}/auth/me`, payload).pipe(
      tap((res) => {
        localStorage.setItem(this.userKey, JSON.stringify(res.data));
        this.userSignal.set(res.data);
      })
    );
  }

  logout() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.userSignal.set(null);
    this.router.navigate(['/login']);
  }

  redirectToDashboard() {
    const role = this.userRole();
    if (role === 'admin') this.router.navigate(['/admin']);
    else if (role === 'organizer') this.router.navigate(['/organizer']);
    else this.router.navigate(['/participant']);
  }

  private persistSession(token: string, user: User) {
    localStorage.setItem(this.tokenKey, token);
    localStorage.setItem(this.userKey, JSON.stringify(user));
    this.userSignal.set(user);
  }
}
