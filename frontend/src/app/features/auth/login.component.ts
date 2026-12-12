import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div style="max-width:420px;margin:4rem auto;padding:2rem;background:#fff;border:1px solid #e2e8f0;border-radius:14px;box-shadow:0 10px 25px rgba(15,23,42,0.06);font-family:sans-serif">
      <h2 style="margin:0 0 0.35rem;color:#0f172a">Welcome Back</h2>
      <p style="margin:0 0 1.5rem;color:#64748b;font-size:0.9rem">Sign in to your Smart Wall Paint Visualizer studio</p>

      <form (ngSubmit)="onSubmit()">
        <div style="margin-bottom:1rem">
          <label style="display:block;font-size:0.84rem;font-weight:600;color:#334155;margin-bottom:0.35rem">Email</label>
          <input type="email"
                 name="email"
                 [(ngModel)]="email"
                 required
                 placeholder="you@example.com"
                 style="width:100%;box-sizing:border-box;padding:0.65rem 0.8rem;border:1.5px solid #cbd5e1;border-radius:8px;font-size:0.92rem" />
        </div>

        <div style="margin-bottom:1.25rem">
          <label style="display:block;font-size:0.84rem;font-weight:600;color:#334155;margin-bottom:0.35rem">Password</label>
          <div style="position:relative;display:flex;align-items:center">
            <input [type]="showPassword ? 'text' : 'password'"
                   name="password"
                   [(ngModel)]="password"
                   required
                   placeholder="Enter your password"
                   style="width:100%;box-sizing:border-box;padding:0.65rem 2.6rem 0.65rem 0.8rem;border:1.5px solid #cbd5e1;border-radius:8px;font-size:0.92rem" />
            <button type="button"
                    (click)="showPassword = !showPassword"
                    [attr.aria-label]="showPassword ? 'Hide password' : 'Show password'"
                    style="position:absolute;right:0.6rem;background:none;border:none;cursor:pointer;color:#64748b;display:flex;align-items:center;padding:0.25rem">
              <svg *ngIf="!showPassword" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
              <svg *ngIf="showPassword" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            </button>
          </div>
        </div>

        <p *ngIf="errorMessage" style="color:#dc2626;font-size:0.84rem;margin:0 0 1rem">{{ errorMessage }}</p>

        <button type="submit"
                [disabled]="loading"
                style="width:100%;padding:0.72rem;background:#0f172a;color:#fff;border:none;border-radius:8px;font-size:0.95rem;font-weight:700;cursor:pointer">
          {{ loading ? 'Signing in...' : 'Sign In' }}
        </button>
      </form>

      <p style="margin:1.25rem 0 0;text-align:center;font-size:0.86rem;color:#64748b">
        Don't have an account? <a routerLink="/register" style="color:#0284c7;font-weight:600;text-decoration:none">Create one</a>
      </p>
    </div>
  `
})
export class LoginComponent {
  email = '';
  password = '';
  showPassword = false;
  loading = false;
  errorMessage = '';

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit(): void {
    this.loading = true;
    this.errorMessage = '';
    this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/upload']);
      },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Invalid email or password';
      }
    });
  }
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div style="max-width:420px;margin:4rem auto;padding:2rem;background:#fff;border:1px solid #e2e8f0;border-radius:14px;box-shadow:0 10px 25px rgba(15,23,42,0.06);font-family:sans-serif">
      <h2 style="margin:0 0 0.35rem;color:#0f172a">Create Studio Account</h2>
      <p style="margin:0 0 1.5rem;color:#64748b;font-size:0.9rem">Start visualizing wall colors in your real rooms</p>

      <form (ngSubmit)="onSubmit()">
        <div style="margin-bottom:1rem">
          <label style="display:block;font-size:0.84rem;font-weight:600;color:#334155;margin-bottom:0.35rem">Full Name</label>
          <input type="text"
                 name="name"
                 [(ngModel)]="name"
                 required
                 placeholder="e.g. Aarav Sharma"
                 style="width:100%;box-sizing:border-box;padding:0.65rem 0.8rem;border:1.5px solid #cbd5e1;border-radius:8px;font-size:0.92rem" />
        </div>

        <div style="margin-bottom:1rem">
          <label style="display:block;font-size:0.84rem;font-weight:600;color:#334155;margin-bottom:0.35rem">Email</label>
          <input type="email"
                 name="email"
                 [(ngModel)]="email"
                 required
                 placeholder="you@example.com"
                 style="width:100%;box-sizing:border-box;padding:0.65rem 0.8rem;border:1.5px solid #cbd5e1;border-radius:8px;font-size:0.92rem" />
        </div>

        <div style="margin-bottom:1.25rem">
          <label style="display:block;font-size:0.84rem;font-weight:600;color:#334155;margin-bottom:0.35rem">Password</label>
          <div style="position:relative;display:flex;align-items:center">
            <input [type]="showPassword ? 'text' : 'password'"
                   name="password"
                   [(ngModel)]="password"
                   required
                   minlength="6"
                   placeholder="Create a password (min 6 chars)"
                   style="width:100%;box-sizing:border-box;padding:0.65rem 2.6rem 0.65rem 0.8rem;border:1.5px solid #cbd5e1;border-radius:8px;font-size:0.92rem" />
            <button type="button"
                    (click)="showPassword = !showPassword"
                    [attr.aria-label]="showPassword ? 'Hide password' : 'Show password'"
                    style="position:absolute;right:0.6rem;background:none;border:none;cursor:pointer;color:#64748b;display:flex;align-items:center;padding:0.25rem">
              <svg *ngIf="!showPassword" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
              <svg *ngIf="showPassword" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            </button>
          </div>
        </div>

        <p *ngIf="errorMessage" style="color:#dc2626;font-size:0.84rem;margin:0 0 1rem">{{ errorMessage }}</p>

        <button type="submit"
                [disabled]="loading"
                style="width:100%;padding:0.72rem;background:#0f172a;color:#fff;border:none;border-radius:8px;font-size:0.95rem;font-weight:700;cursor:pointer">
          {{ loading ? 'Creating account...' : 'Create Account' }}
        </button>
      </form>

      <p style="margin:1.25rem 0 0;text-align:center;font-size:0.86rem;color:#64748b">
        Already have an account? <a routerLink="/login" style="color:#0284c7;font-weight:600;text-decoration:none">Sign in</a>
      </p>
    </div>
  `
})
export class RegisterComponent {
  name = '';
  email = '';
  password = '';
  showPassword = false;
  loading = false;
  errorMessage = '';

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit(): void {
    this.loading = true;
    this.errorMessage = '';
    this.authService.register({ name: this.name, email: this.email, password: this.password }).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/upload']);
      },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Registration failed. Please try again.';
      }
    });
  }
}