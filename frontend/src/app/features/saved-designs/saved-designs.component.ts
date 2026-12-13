import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ProjectService, RoomProject } from '../../core/services/project.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-saved-designs',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="saved-designs-container">
      <div class="header-row">
        <div>
          <h1>Saved Room Makeovers</h1>
          <p class="subtitle">Reopen any saved project in the studio to adjust colors, finishes, or wall masks.</p>
        </div>
        <a routerLink="/upload" class="btn-primary">+ New Room Makeover</a>
      </div>

      <div *ngIf="loading" class="status-box">Loading your saved designs...</div>
      <div *ngIf="errorMessage" class="error-box">{{ errorMessage }}</div>

      <div *ngIf="!loading && projects.length === 0 && !errorMessage" class="empty-state">
        <h3>No saved designs yet</h3>
        <p>Upload a room photo and apply your first paint palette to see it here.</p>
        <a routerLink="/upload" class="btn-primary">Start Visualizing</a>
      </div>

      <div class="designs-grid" *ngIf="!loading && projects.length > 0">
        <div class="design-card" *ngFor="let project of projects">
          <div class="card-preview">
            <img
              [src]="resolveImageUrl(project.previewImageUrl || project.originalImageUrl)"
              [alt]="project.projectName"
            />
            <span class="finish-badge">{{ project.wall.finish || 'Matte' }}</span>
          </div>

          <div class="card-body">
            <h3>{{ project.projectName }}</h3>
            <div class="swatch-row">
              <span
                class="color-dot"
                [style.backgroundColor]="project.wall.hexApplied || '#638068'"
              ></span>
              <span>{{ project.wall.hexApplied | uppercase }}</span>

              <ng-container *ngIf="project.wall.dualToneEnabled && project.wall.secondaryHex">
                <span class="divider">+</span>
                <span
                  class="color-dot"
                  [style.backgroundColor]="project.wall.secondaryHex"
                ></span>
                <span>{{ project.wall.secondaryHex | uppercase }}</span>
              </ng-container>
            </div>

            <div class="card-actions">
              <button type="button" class="btn-edit" (click)="editDesign(project)">
                Edit Design
              </button>
              <button type="button" class="btn-delete" (click)="deleteDesign(project._id)">
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .saved-designs-container { max-width: 1200px; margin: 2rem auto; padding: 0 1.5rem; }
    .header-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem; }
    .subtitle { color: #64748b; margin-top: 0.25rem; }
    .btn-primary { background: #1e293b; color: #fff; padding: 0.65rem 1.25rem; border-radius: 8px; text-decoration: none; font-weight: 500; display: inline-block; }
    .designs-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 1.5rem; }
    .design-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
    .card-preview { position: relative; height: 200px; background: #f1f5f9; }
    .card-preview img { width: 100%; height: 100%; object-fit: cover; }
    .finish-badge { position: absolute; top: 10px; right: 10px; background: rgba(15,23,42,0.8); color: #fff; font-size: 0.75rem; padding: 0.25rem 0.6rem; border-radius: 999px; }
    .card-body { padding: 1.1rem; }
    .card-body h3 { margin: 0 0 0.6rem; font-size: 1.05rem; color: #0f172a; }
    .swatch-row { display: flex; align-items: center; gap: 0.45rem; font-size: 0.85rem; color: #475569; margin-bottom: 1rem; }
    .color-dot { width: 16px; height: 16px; border-radius: 50%; border: 1px solid rgba(0,0,0,0.15); display: inline-block; }
    .card-actions { display: flex; gap: 0.6rem; }
    .btn-edit { flex: 1; background: #2563eb; color: #fff; border: none; padding: 0.55rem; border-radius: 6px; cursor: pointer; font-weight: 500; }
    .btn-delete { background: #fee2e2; color: #b91c1c; border: none; padding: 0.55rem 0.9rem; border-radius: 6px; cursor: pointer; font-weight: 500; }
    .status-box, .empty-state { text-align: center; padding: 3rem 1rem; color: #64748b; }
    .empty-state .btn-primary { margin-top: 1rem; }
    .error-box { background: #fef2f2; color: #b91c1c; padding: 1rem; border-radius: 8px; margin-bottom: 1rem; }
  `]
})
export class SavedDesignsComponent implements OnInit {
  projects: RoomProject[] = [];
  loading = true;
  errorMessage = '';
  private isBrowser: boolean;

  constructor(
    private projectService: ProjectService,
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
    this.projectService.getMyProjects().subscribe({
      next: (data) => {
        this.projects = data;
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to load saved designs.';
        this.loading = false;
      }
    });
  }

  editDesign(project: RoomProject): void {
    this.router.navigate(['/upload'], {
      queryParams: { editId: project._id },
      state: { editProject: project }
    });
  }

  resolveImageUrl(url: string): string {
    if (!url) return '';
    if (url.startsWith('http') || url.startsWith('data:')) {
      return url;
    }
    return `${environment.apiUrl}${url.startsWith('/') ? '' : '/'}${url}`;
  }

  deleteDesign(id?: string): void {
    if (!id) return;
    this.projectService.deleteProject(id).subscribe({
      next: () => {
        this.projects = this.projects.filter((p) => p._id !== id);
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Could not delete design.';
      }
    });
  }
}