import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { PanelService, ResumenPanel } from '../../services/panel.service';

@Component({
  selector: 'app-panel',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule],
  template: `
    <div class="panel-grid">
      <mat-card>
        <mat-card-content>
          <mat-icon>inventory_2</mat-icon>
          <h2>{{ resumen?.totalEquipos }}</h2>
          <p>Total equipos</p>
        </mat-card-content>
      </mat-card>
      <mat-card>
        <mat-card-content>
          <mat-icon color="primary">check_circle</mat-icon>
          <h2>{{ resumen?.unidadesDisponibles }}</h2>
          <p>Unidades disponibles</p>
        </mat-card-content>
      </mat-card>
      <mat-card>
        <mat-card-content>
          <mat-icon color="accent">assignment</mat-icon>
          <h2>{{ resumen?.prestamosActivos }}</h2>
          <p>Préstamos activos</p>
        </mat-card-content>
      </mat-card>
      <mat-card class="warn">
        <mat-card-content>
          <mat-icon color="warn">warning</mat-icon>
          <h2>{{ resumen?.prestamosVencidos }}</h2>
          <p>Préstamos vencidos</p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`.panel-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; padding: 16px; }
  mat-card { text-align: center; } h2 { font-size: 2rem; margin: 8px 0; }`]
})
export class PanelComponent implements OnInit {
  resumen?: ResumenPanel;

  constructor(private panelService: PanelService) {}

  ngOnInit() {
    this.panelService.resumen().subscribe(r => this.resumen = r);
  }
}
