import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'panel', pathMatch: 'full' },
  { path: 'panel',       title: 'Panel | LabPresta',       loadComponent: () => import('./pages/panel/panel.component').then(m => m.PanelComponent) },
  { path: 'equipos',     title: 'Equipos | LabPresta',     loadComponent: () => import('./pages/equipos/equipos.component').then(m => m.EquiposComponent) },
  { path: 'estudiantes', title: 'Estudiantes | LabPresta', loadComponent: () => import('./pages/estudiantes/estudiantes.component').then(m => m.EstudiantesComponent) },
  { path: 'prestamos',   title: 'Préstamos | LabPresta',   loadComponent: () => import('./pages/prestamos/prestamos.component').then(m => m.PrestamosComponent) },
  { path: '**', redirectTo: 'panel' }
];
