import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive,
            MatToolbarModule, MatButtonModule, MatSidenavModule, MatListModule, MatIconModule],
  template: `
    <mat-toolbar color="primary" class="barra">
      <mat-icon>science</mat-icon>
      <span class="marca">LabPresta</span>
      <span class="subtitulo">Laboratorio IST Horizonte</span>
    </mat-toolbar>
    <mat-sidenav-container class="contenedor">
      <mat-sidenav mode="side" opened class="menu">
        <mat-nav-list>
          @for (item of menu; track item.ruta) {
            <a mat-list-item [routerLink]="item.ruta" routerLinkActive #rla="routerLinkActive" [activated]="rla.isActive">
              <mat-icon matListItemIcon>{{ item.icono }}</mat-icon>
              <span matListItemTitle>{{ item.texto }}</span>
            </a>
          }
        </mat-nav-list>
      </mat-sidenav>
      <mat-sidenav-content>
        <router-outlet />
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .barra { position: relative; z-index: 2; box-shadow: 0 2px 4px rgba(0,0,0,.2); }
    .marca { margin-left: 8px; font-weight: 500; }
    .subtitulo { margin-left: 16px; font-size: .9rem; opacity: .8; }
    .contenedor { height: calc(100vh - 64px); }
    .menu { width: 220px; border-right: 1px solid rgba(0,0,0,.08); }
  `]
})
export class AppComponent {
  menu = [
    { ruta: '/panel', icono: 'dashboard', texto: 'Panel' },
    { ruta: '/equipos', icono: 'devices', texto: 'Equipos' },
    { ruta: '/estudiantes', icono: 'people', texto: 'Estudiantes' },
    { ruta: '/prestamos', icono: 'assignment', texto: 'Préstamos' }
  ];
}
