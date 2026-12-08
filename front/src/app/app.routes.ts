import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'panel', pathMatch: 'full' },
  { path: 'panel',       loadComponent: () => import('./pages/panel/panel.component').then(m => m.PanelComponent) },
  { path: 'equipos',     loadComponent: () => import('./pages/equipos/equipos.component').then(m => m.EquiposComponent) },
  { path: 'estudiantes', loadComponent: () => import('./pages/estudiantes/estudiantes.component').then(m => m.EstudiantesComponent) },
  { path: 'prestamos',   loadComponent: () => import('./pages/prestamos/prestamos.component').then(m => m.PrestamosComponent) },
];
