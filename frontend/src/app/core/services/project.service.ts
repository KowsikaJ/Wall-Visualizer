import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Point {
  x: number;
  y: number;
}

export interface WallLayer {
  polygonCoordinates: Point[][];
  maskBase64?: string;
  hexApplied: string;
  finish: string;
  opacity: number;
}

export interface RoomProject {
  _id?: string;
  projectName: string;
  originalImageUrl: string;
  previewImageUrl?: string;
  wall: WallLayer;
  createdAt?: string;
}

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private apiUrl = 'http://localhost:5000/api/projects';

  constructor(private http: HttpClient) {}

  uploadRoomImage(file: File): Observable<{ imageUrl: string }> {
    const formData = new FormData();
    formData.append('roomImage', file);
    return this.http.post<{ imageUrl: string }>(`${this.apiUrl}/upload`, formData);
  }

  saveProject(project: RoomProject): Observable<RoomProject> {
    return this.http.post<RoomProject>(this.apiUrl, project);
  }

  getMyProjects(): Observable<RoomProject[]> {
    return this.http.get<RoomProject[]>(this.apiUrl);
  }

  getProjectById(id: string): Observable<RoomProject> {
    return this.http.get<RoomProject>(`${this.apiUrl}/${id}`);
  }

  updateProject(id: string, project: Partial<RoomProject>): Observable<RoomProject> {
    return this.http.put<RoomProject>(`${this.apiUrl}/${id}`, project);
  }

  deleteProject(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }
}