import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ProjectService, RoomProject } from '../../core/services/project.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-saved-designs',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div style="max-width:1100px;margin:2.5rem auto;padding:0 1.5rem;font-family:sans-serif">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.75rem">
        <div>
          <h2 style="margin:0;color:#0f172a">Saved Room Designs</h2>
          <p style="margin:0.25rem 0 0;color:#64748b;font-size:0.9rem">
            Re-open any saved makeover to tweak colors, finishes, or dual-tone splits
          </p>
        </div>
        <a routerLink="/upload"
           style="padding:0.65rem 1.1rem;background:#0f172a;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;font-size:0.88rem">
          + New Room Photo
        </a>
      </div>

      <p *ngIf="loading" style="color:#64748b">Loading your saved designs...</p>
      <p *ngIf="errorMessage" style="color:#dc2626;background:#fef2f2;padding:0.85rem 1rem;border-radius:8px;border:1px solid #fecaca">
        {{ errorMessage }}
      </p>

      <div *ngIf="!loading && !errorMessage && projects.length === 0"
           style="text-align:center;padding:3rem;border:2px dashed #cbd5e1;border-radius:14px;background:#fff">
        <p style="color:#475569;margin-bottom:1rem">You haven't saved any room designs yet.</p>
        <a routerLink="/upload" style="color:#0284c7;font-weight:600;text-decoration:none">
          Upload a room photo to start &rarr;
        </a>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:1.5rem">
        <div *ngFor="let project of projects"
             style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;box-shadow:0 4px 14px rgba(15,23,42,0.05)">
          <img [src]="resolveImageUrl(project.previewImageUrl || project.originalImageUrl)"
               [alt]="project.projectName"
               style="width:100%;height:190px;object-fit:cover;display:block;background:#f1f5f9" />

          <div style="padding:1rem">
            <h3 style="margin:0 0 0.4rem;font-size:1.05rem;color:#0f172a">{{ project.projectName }}</h3>

            <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.9rem;font-size:0.82rem;color:#475569">
              <span [style.backgroundColor]="project.wall?.hexApplied || '#638068'"
                    style="width:16px;height:16px;border-radius:4px;border:1px solid #cbd5e1;display:inline-block"></span>
              <span>{{ project.wall?.hexApplied | uppercase }}</span>
              <span>&bull;</span>
              <span>{{ project.wall?.finish || 'Matte' }}</span>
            </div>

            <div style="display:flex;gap:0.5rem">
              <button type="button"
                      (click)="editDesign(project)"
                      style="flex:1;padding:0.55rem;background:#0f172a;color:#fff;border:none;border-radius:7px;font-weight:600;font-size:0.84rem;cursor:pointer">
                Edit Design
              </button>
              <button type="button"
                      (click)="deleteDesign(project._id)"
                      style="padding:0.55rem 0.85rem;background:#fee2e2;color:#b91c1c;border:none;border-radius:7px;font-weight:600;font-size:0.84rem;cursor:pointer">
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class SavedDesignsComponent implements OnInit {
  projects: RoomProject[] = [];
  loading = true;
  errorMessage = '';
  private isBrowser: boolean;

  constructor(
    private projectService: ProjectService,
    private authService: AuthService,
    private router: Router,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    if (!this.isBrowser) {
      return;
    }
    this.loadProjects();
  }

  loadProjects(): void {
    this.loading = true;
    this.errorMessage = '';
    this.projectService.getMyProjects().subscribe({
      next: (data: RoomProject[]) => {
        this.projects = data;
        this.loading = false;
      },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        if (err.status === 401) {
          this.authService.logout();
          this.router.navigate(['/login']);
          return;
        }
        this.errorMessage = err.error?.message || 'Could not load saved designs. Please check that the backend is running.';
      }
    });
  }

  resolveImageUrl(url?: string): string {
    if (!url) return '';
    return url.startsWith('http') || url.startsWith('data:')
      ? url
      : `http://localhost:5000${url}`;
  }

  editDesign(project: RoomProject): void {
    this.router.navigate(['/upload'], {
      queryParams: { editId: project._id },
      state: { editProject: project }
    });
  }

  deleteDesign(id?: string): void {
    if (!id || !confirm('Delete this saved design?')) return;
    this.projectService.deleteProject(id).subscribe({
      next: () => {
        this.projects = this.projects.filter((p) => p._id !== id);
      },
      error: (err: HttpErrorResponse) => {
        alert(err.error?.message || 'Failed to delete design');
      }
    });
  }
}