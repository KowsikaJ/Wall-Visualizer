import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ProjectService, RoomProject } from '../../core/services/project.service';
import { VisualizerComponent } from '../visualizer/visualizer.component';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule, VisualizerComponent],
  template: `
    <div *ngIf="!uploadedImageUrl && !loadingProject" style="max-width:640px;margin:3rem auto;padding:2rem;text-align:center;border:2px dashed #cbd5e1;border-radius:16px;background:#fff">
      <h2>Upload a Room Photo</h2>
      <p style="color:#64748b;margin-bottom:1.5rem">Choose a clear photo of your room (JPG, PNG, or WEBP) to start visualizing wall colors.</p>
      <input type="file" accept="image/*" (change)="onFileSelected($event)" />
      <p *ngIf="uploading" style="color:#0284c7;margin-top:1rem">Uploading room image...</p>
    </div>

    <p *ngIf="loadingProject" style="text-align:center;margin-top:3rem;color:#64748b">
      Loading saved room design...
    </p>

    <app-visualizer
      *ngIf="uploadedImageUrl"
      [roomImageSrc]="uploadedImageUrl"
      [existingProject]="projectToEdit">
    </app-visualizer>
  `
})
export class UploadComponent implements OnInit {
  uploadedImageUrl = '';
  uploading = false;
  loadingProject = false;
  projectToEdit: RoomProject | null = null;
  private isBrowser: boolean;

  constructor(
    private projectService: ProjectService,
    private route: ActivatedRoute,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    if (!this.isBrowser) {
      return;
    }

    const editId = this.route.snapshot.queryParamMap.get('editId');
    const stateProject = window.history?.state?.editProject as RoomProject | undefined;

    if (editId) {
      this.loadingProject = true;
      this.projectService.getProjectById(editId).subscribe({
        next: (project: RoomProject) => {
          this.applyProjectForEdit(project);
          this.loadingProject = false;
        },
        error: () => {
          this.loadingProject = false;
          if (stateProject) this.applyProjectForEdit(stateProject);
        }
      });
    } else if (stateProject && stateProject._id) {
      this.applyProjectForEdit(stateProject);
    }
  }

  private applyProjectForEdit(project: RoomProject): void {
    this.projectToEdit = project;
    const raw = project.originalImageUrl;
    this.uploadedImageUrl =
      raw.startsWith('http') || raw.startsWith('data:')
        ? raw
        : `${environment.apiUrl}${raw}`;
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];
    this.uploading = true;
    this.projectToEdit = null;

    this.projectService.uploadRoomImage(file).subscribe({
      next: (res: { imageUrl: string }) => {
        this.uploadedImageUrl = res.imageUrl.startsWith('http')
          ? res.imageUrl
          : `${environment.apiUrl}${res.imageUrl}`;
        this.uploading = false;
      },
      error: (err: HttpErrorResponse) => {
        this.uploading = false;
        alert(err.error?.message || 'Upload failed');
      }
    });
  }
}