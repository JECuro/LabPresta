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
    <mat-toolbar color="primary">
      <mat-icon>science</mat-icon>
      <span style="margin-left:8px">LabPresta</span>
    </mat-toolbar>

    <mat-sidenav-container style="height: calc(100vh - 64px)">
      <mat-sidenav mode="side" opened style="width:200px">
        <mat-nav-list>
          <a mat-list-item routerLink="/panel"       routerLinkActive="active"><mat-icon>dashboard</mat-icon> Panel</a>
          <a mat-list-item routerLink="/equipos"     routerLinkActive="active"><mat-icon>devices</mat-icon> Equipos</a>
          <a mat-list-item routerLink="/estudiantes" routerLinkActive="active"><mat-icon>people</mat-icon> Estudiantes</a>
          <a mat-list-item routerLink="/prestamos"   routerLinkActive="active"><mat-icon>assignment</mat-icon> Préstamos</a>
        </mat-nav-list>
      </mat-sidenav>
      <mat-sidenav-content>
        <router-outlet />
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`a.active { background: rgba(0,0,0,.1); }`]
})
export class AppComponent {}
