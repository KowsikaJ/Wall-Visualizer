import { Routes } from '@angular/router';
import { LoginComponent, RegisterComponent } from './features/auth/login.component';
import { UploadComponent } from './features/upload/upload.component';
import { SavedDesignsComponent } from './features/saved-designs/saved-designs.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'upload', component: UploadComponent, canActivate: [authGuard] },
  { path: 'saved-designs', component: SavedDesignsComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: 'login' }
];