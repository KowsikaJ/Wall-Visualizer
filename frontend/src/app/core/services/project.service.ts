import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Point {
  x: number;
  y: number;
}

export interface WallConfig {
  polygonCoordinates?: Point[][];
  maskBase64?: string;
  hexApplied: string;
  finish: 'Matte' | 'Eggshell' | 'Satin' | 'Semi-Gloss';
  opacity: number;
  dualToneEnabled?: boolean;
  secondaryHex?: string;
  dualToneDirection?: 'horizontal' | 'vertical';
  dualToneSplit?: number;
}

export interface RoomProject {
  _id?: string;
  userId?: string;
  projectName: string;
  originalImageUrl: string;
  previewImageUrl?: string;
  wall: WallConfig;
  createdAt?: string;
  updatedAt?: string;
}

export type Project = RoomProject;

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  private apiUrl = `${environment.apiUrl}/api/projects`;

  constructor(private http: HttpClient) {}

 uploadRoomImage(file: File): Observable<{ imageUrl: string }> {
    const formData = new FormData();
    formData.append('roomImage', file);
    return this.http.post<{ imageUrl: string }>(`${this.apiUrl}/upload`, formData);
  }

  saveProject(projectData: RoomProject): Observable<RoomProject> {
    return this.http.post<RoomProject>(this.apiUrl, projectData);
  }

  getMyProjects(): Observable<RoomProject[]> {
    return this.http.get<RoomProject[]>(this.apiUrl);
  }

  getUserProjects(): Observable<RoomProject[]> {
    return this.http.get<RoomProject[]>(this.apiUrl);
  }

  getProjectById(id: string): Observable<RoomProject> {
    return this.http.get<RoomProject>(`${this.apiUrl}/${id}`);
  }

  updateProject(id: string, projectData: Partial<RoomProject>): Observable<RoomProject> {
    return this.http.put<RoomProject>(`${this.apiUrl}/${id}`, projectData);
  }

  deleteProject(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }
}