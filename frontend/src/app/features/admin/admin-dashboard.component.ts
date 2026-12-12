import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div style="padding:2rem;font-family:sans-serif">
      <h2>Admin KPI & Paint Catalogue Dashboard</h2>

      <div *ngIf="kpis" style="display:grid;grid-template-columns:repeat(4,1fr);gap:1rem;margin:1.5rem 0">
        <div style="padding:1.25rem;background:#f1f5f9;border-radius:10px">
          <small>Registered Users</small><h3>{{ kpis.totalUsers }}</h3>
        </div>
        <div style="padding:1.25rem;background:#f1f5f9;border-radius:10px">
          <small>Rooms Uploaded</small><h3>{{ kpis.totalRoomsUploaded }}</h3>
        </div>
        <div style="padding:1.25rem;background:#f1f5f9;border-radius:10px">
          <small>Saved Designs</small><h3>{{ kpis.totalSavedDesigns }}</h3>
        </div>
        <div style="padding:1.25rem;background:#f1f5f9;border-radius:10px">
          <small>Active Shades</small><h3>{{ kpis.activePaletteCount }}</h3>
        </div>
      </div>

      <h3>Add New Paint Shade</h3>
      <form (ngSubmit)="addColor()" style="display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:2rem">
        <input [(ngModel)]="newColor.name" name="name" placeholder="Shade Name (e.g. Sage Mist)" required />
        <input [(ngModel)]="newColor.shadeCode" name="code" placeholder="Code (e.g. N390-4)" required />
        <input [(ngModel)]="newColor.hexCode" name="hex" type="color" />
        <input [(ngModel)]="newColor.rgbCode" name="rgb" placeholder="RGB (e.g. 122,145,123)" required />
        <button type="submit">Add Shade</button>
      </form>
    </div>
  `
})
export class AdminDashboardComponent implements OnInit {
  kpis: any;
  newColor = { name: '', shadeCode: '', hexCode: '#5B8A72', rgbCode: '91,138,114' };

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadKpis();
  }

  loadKpis() {
    this.http.get<any>('http://localhost:5000/api/admin/kpis').subscribe(res => (this.kpis = res.kpis));
  }

  addColor() {
    this.http.post('http://localhost:5000/api/colors', this.newColor).subscribe(() => {
      alert('Paint shade added!');
      this.loadKpis();
    });
  }
}