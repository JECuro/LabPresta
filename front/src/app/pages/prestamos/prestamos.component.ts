import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { PrestamoService, Prestamo } from '../../services/prestamo.service';

@Component({
  selector: 'app-prestamos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatTableModule, MatButtonModule,
            MatInputModule, MatFormFieldModule, MatTabsModule, MatIconModule],
  template: `
    <div style="padding:16px">
      <h2>Préstamos</h2>

      <mat-tab-group>
        <mat-tab label="Activos">
          <ng-template matTabContent>
            <table mat-table [dataSource]="activos" style="width:100%;margin-top:12px">
              <ng-container matColumnDef="estudiante"><th mat-header-cell *matHeaderCellDef>Estudiante</th><td mat-cell *matCellDef="let p">{{p.estudiante.nombres}} {{p.estudiante.apellidos}}</td></ng-container>
              <ng-container matColumnDef="equipo"><th mat-header-cell *matHeaderCellDef>Equipo</th><td mat-cell *matCellDef="let p">{{p.equipo.nombre}}</td></ng-container>
              <ng-container matColumnDef="fechaLimite"><th mat-header-cell *matHeaderCellDef>Fecha límite</th><td mat-cell *matCellDef="let p">{{p.fechaLimite}}</td></ng-container>
              <ng-container matColumnDef="accion">
                <th mat-header-cell *matHeaderCellDef></th>
                <td mat-cell *matCellDef="let p">
                  <button mat-raised-button color="accent" (click)="devolver(p.id!)">Devolver</button>
                </td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="colsActivos"></tr>
              <tr mat-row *matRowDef="let row; columns: colsActivos;"></tr>
            </table>
          </ng-template>
        </mat-tab>

        <mat-tab label="Vencidos">
          <ng-template matTabContent>
            <table mat-table [dataSource]="vencidos" style="width:100%;margin-top:12px">
              <ng-container matColumnDef="estudiante"><th mat-header-cell *matHeaderCellDef>Estudiante</th><td mat-cell *matCellDef="let p">{{p.estudiante.nombres}} {{p.estudiante.apellidos}}</td></ng-container>
              <ng-container matColumnDef="equipo"><th mat-header-cell *matHeaderCellDef>Equipo</th><td mat-cell *matCellDef="let p">{{p.equipo.nombre}}</td></ng-container>
              <ng-container matColumnDef="fechaLimite"><th mat-header-cell *matHeaderCellDef>Fecha límite</th><td mat-cell *matCellDef="let p">{{p.fechaLimite}}</td></ng-container>
              <tr mat-header-row *matHeaderRowDef="colsVencidos"></tr>
              <tr mat-row *matRowDef="let row; columns: colsVencidos;"></tr>
            </table>
          </ng-template>
        </mat-tab>
      </mat-tab-group>

      <h3 style="margin-top:24px">Registrar préstamo</h3>
      <form [formGroup]="form" (ngSubmit)="registrar()" style="display:flex;gap:12px;flex-wrap:wrap">
        <mat-form-field><mat-label>ID Estudiante</mat-label><input matInput type="number" formControlName="estudianteId"></mat-form-field>
        <mat-form-field><mat-label>ID Equipo</mat-label><input matInput type="number" formControlName="equipoId"></mat-form-field>
        <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid">Registrar</button>
      </form>
    </div>
  `
})
export class PrestamosComponent implements OnInit {
  activos: Prestamo[] = [];
  vencidos: Prestamo[] = [];
  colsActivos = ['estudiante', 'equipo', 'fechaLimite', 'accion'];
  colsVencidos = ['estudiante', 'equipo', 'fechaLimite'];
  form: FormGroup;

  constructor(private prestamoService: PrestamoService, private fb: FormBuilder) {
    this.form = this.fb.group({
      estudianteId: [null, Validators.required],
      equipoId: [null, Validators.required]
    });
  }

  ngOnInit() { this.cargar(); }

  cargar() {
    this.prestamoService.listar('ACTIVO').subscribe(p => this.activos = p);
    this.prestamoService.listar('VENCIDO').subscribe(p => this.vencidos = p);
  }

  registrar() {
    const { estudianteId, equipoId } = this.form.value;
    this.prestamoService.registrar(estudianteId, equipoId).subscribe(() => {
      this.form.reset();
      this.cargar();
    });
  }

  devolver(id: number) {
    this.prestamoService.registrarDevolucion(id).subscribe(() => this.cargar());
  }
}
