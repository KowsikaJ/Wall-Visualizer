import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav *ngIf="auth.getUser()" style="display:flex;justify-content:space-between;align-items:center;padding:1rem 2rem;background:#0f172a;color:#fff;font-family:sans-serif">
      <strong>{{ title }}</strong>
      <div style="display:flex;gap:1.25rem;align-items:center">
        <a routerLink="/upload" style="color:#e2e8f0;text-decoration:none">Room Studio</a>
        <a routerLink="/saved" style="color:#e2e8f0;text-decoration:none">Saved Designs</a>
        <a *ngIf="auth.getUser()?.role === 'Admin'" routerLink="/admin" style="color:#38bdf8;text-decoration:none">Admin KPIs</a>
        <button (click)="logout()" style="background:#334155;color:#fff;border:none;padding:.4rem .8rem;border-radius:6px;cursor:pointer">Logout</button>
      </div>
    </nav>
    <router-outlet></router-outlet>
  `
})
export class AppComponent {
  title = 'ChromaSpace Visualizer';

  constructor(public auth: AuthService, private router: Router) {}

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}