import { Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { PanelService, ResumenPanel } from '../../services/panel.service';
import { ignorarError } from '../../interceptors/ignorar-error';

interface Indicador {
  clave: keyof ResumenPanel;
  titulo: string;
  icono: string;
  clase: string;
  ruta: string;
}

// HU12: panel resumen del laboratorio
@Component({
  selector: 'app-panel',
  standalone: true,
  imports: [DatePipe, RouterLink, MatCardModule, MatIconModule, MatButtonModule, MatTooltipModule],
  template: `
    <div class="pagina">
      <div class="pagina-titulo">
        <mat-icon color="primary">dashboard</mat-icon>
        <div>
          <h1>Panel resumen</h1>
          <p>Estado general del laboratorio · {{ hoy | date: "EEEE d 'de' MMMM 'de' y" }}</p>
        </div>
        <span class="espaciador"></span>
        <button mat-icon-button matTooltip="Actualizar" (click)="cargar()"><mat-icon>refresh</mat-icon></button>
      </div>

      <div class="grid">
        @for (i of indicadores; track i.clave) {
          <mat-card class="indicador {{ i.clase }}" [routerLink]="i.ruta">
            <mat-card-content>
              <div class="icono"><mat-icon>{{ i.icono }}</mat-icon></div>
              <div>
                <div class="valor">{{ resumen ? resumen[i.clave] : '—' }}</div>
                <div class="titulo">{{ i.titulo }}</div>
              </div>
            </mat-card-content>
          </mat-card>
        }
      </div>

      @if (resumen && resumen.prestamosVencidos > 0) {
        <mat-card class="alerta">
          <mat-card-content>
            <mat-icon>warning</mat-icon>
            Hay {{ resumen.prestamosVencidos }} préstamo(s) vencido(s) pendientes de recuperación.
            <a mat-button color="warn" routerLink="/prestamos">Ver préstamos</a>
          </mat-card-content>
        </mat-card>
      }
    </div>
  `,
  styles: [`
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 16px; }
    .indicador { cursor: pointer; transition: box-shadow .2s; }
    .indicador:hover { box-shadow: 0 4px 12px rgba(0,0,0,.15); }
    .indicador mat-card-content { display: flex; align-items: center; gap: 16px; padding: 20px; }
    .icono { width: 56px; height: 56px; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
    .icono mat-icon { font-size: 30px; width: 30px; height: 30px; }
    .valor { font-size: 2.2rem; font-weight: 500; line-height: 1; }
    .titulo { margin-top: 6px; color: rgba(0,0,0,.6); }
    .azul .icono { background: #e8eaf6; color: #3f51b5; }
    .verde .icono { background: #e8f5e9; color: #2e7d32; }
    .naranja .icono { background: #fff3e0; color: #ef6c00; }
    .rojo .icono { background: #ffebee; color: #c62828; }
    .rojo .valor { color: #c62828; }
    .alerta { margin-top: 20px; background: #fff4f4; }
    .alerta mat-card-content { display: flex; align-items: center; gap: 8px; color: #c62828; }
    .espaciador { flex: 1; }
  `]
})
export class PanelComponent implements OnInit {
  resumen?: ResumenPanel;
  hoy = new Date();

  indicadores: Indicador[] = [
    { clave: 'totalEquipos', titulo: 'Equipos activos', icono: 'inventory_2', clase: 'azul', ruta: '/equipos' },
    { clave: 'unidadesDisponibles', titulo: 'Unidades disponibles', icono: 'check_circle', clase: 'verde', ruta: '/equipos' },
    { clave: 'prestamosActivos', titulo: 'Préstamos activos', icono: 'assignment', clase: 'naranja', ruta: '/prestamos' },
    { clave: 'prestamosVencidos', titulo: 'Préstamos vencidos', icono: 'warning', clase: 'rojo', ruta: '/prestamos' }
  ];

  constructor(private panelService: PanelService) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.hoy = new Date();
    this.panelService.resumen().subscribe({ next: r => this.resumen = r, error: ignorarError });
  }
}
