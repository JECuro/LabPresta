import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { EquipoService, Equipo } from '../../services/equipo.service';

@Component({
  selector: 'app-equipos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatTableModule, MatButtonModule,
            MatInputModule, MatFormFieldModule, MatIconModule],
  template: `
    <div style="padding:16px">
      <h2>Equipos</h2>

      <mat-form-field>
        <mat-label>Buscar</mat-label>
        <input matInput (input)="buscar($event)" placeholder="Nombre o categoría">
      </mat-form-field>

      <table mat-table [dataSource]="equipos" style="width:100%">
        <ng-container matColumnDef="codigo"><th mat-header-cell *matHeaderCellDef>Código</th><td mat-cell *matCellDef="let e">{{e.codigo}}</td></ng-container>
        <ng-container matColumnDef="nombre"><th mat-header-cell *matHeaderCellDef>Nombre</th><td mat-cell *matCellDef="let e">{{e.nombre}}</td></ng-container>
        <ng-container matColumnDef="categoria"><th mat-header-cell *matHeaderCellDef>Categoría</th><td mat-cell *matCellDef="let e">{{e.categoria}}</td></ng-container>
        <ng-container matColumnDef="stock"><th mat-header-cell *matHeaderCellDef>Disponible</th><td mat-cell *matCellDef="let e">{{e.stockDisponible}}/{{e.stockTotal}}</td></ng-container>
        <ng-container matColumnDef="estado"><th mat-header-cell *matHeaderCellDef>Estado</th><td mat-cell *matCellDef="let e">{{e.estado}}</td></ng-container>
        <ng-container matColumnDef="acciones">
          <th mat-header-cell *matHeaderCellDef>Acciones</th>
          <td mat-cell *matCellDef="let e">
            <button mat-icon-button color="warn" (click)="darDeBaja(e.id!)" [disabled]="e.estado==='BAJA'">
              <mat-icon>block</mat-icon>
            </button>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="cols"></tr>
        <tr mat-row *matRowDef="let row; columns: cols;"></tr>
      </table>

      <h3 style="margin-top:24px">{{ editId ? 'Editar' : 'Registrar' }} equipo</h3>
      <form [formGroup]="form" (ngSubmit)="guardar()" style="display:flex;gap:12px;flex-wrap:wrap">
        <mat-form-field><mat-label>Código</mat-label><input matInput formControlName="codigo"></mat-form-field>
        <mat-form-field><mat-label>Nombre</mat-label><input matInput formControlName="nombre"></mat-form-field>
        <mat-form-field><mat-label>Categoría</mat-label><input matInput formControlName="categoria"></mat-form-field>
        <mat-form-field><mat-label>Stock total</mat-label><input matInput type="number" formControlName="stockTotal"></mat-form-field>
        <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid">Guardar</button>
      </form>
    </div>
  `
})
export class EquiposComponent implements OnInit {
  equipos: Equipo[] = [];
  cols = ['codigo', 'nombre', 'categoria', 'stock', 'estado', 'acciones'];
  form: FormGroup;
  editId?: number;

  constructor(private equipoService: EquipoService, private fb: FormBuilder) {
    this.form = this.fb.group({
      codigo: ['', Validators.required],
      nombre: ['', Validators.required],
      categoria: ['', Validators.required],
      stockTotal: [1, [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit() { this.cargar(); }

  cargar(q?: string) {
    this.equipoService.listar(q).subscribe(e => this.equipos = e);
  }

  buscar(event: Event) {
    this.cargar((event.target as HTMLInputElement).value);
  }

  guardar() {
    const equipo = this.form.value as Equipo;
    const op = this.editId
      ? this.equipoService.editar(this.editId, equipo)
      : this.equipoService.registrar(equipo);
    op.subscribe(() => { this.form.reset({ stockTotal: 1 }); this.editId = undefined; this.cargar(); });
  }

  darDeBaja(id: number) {
    this.equipoService.darDeBaja(id).subscribe(() => this.cargar());
  }
}
