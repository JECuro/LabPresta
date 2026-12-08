import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { EstudianteService, Estudiante } from '../../services/estudiante.service';

@Component({
  selector: 'app-estudiantes',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatTableModule, MatButtonModule,
            MatInputModule, MatFormFieldModule],
  template: `
    <div style="padding:16px">
      <h2>Estudiantes</h2>
      <table mat-table [dataSource]="estudiantes" style="width:100%">
        <ng-container matColumnDef="codigo"><th mat-header-cell *matHeaderCellDef>Código</th><td mat-cell *matCellDef="let e">{{e.codigo}}</td></ng-container>
        <ng-container matColumnDef="nombre"><th mat-header-cell *matHeaderCellDef>Nombre</th><td mat-cell *matCellDef="let e">{{e.nombres}} {{e.apellidos}}</td></ng-container>
        <ng-container matColumnDef="carrera"><th mat-header-cell *matHeaderCellDef>Carrera</th><td mat-cell *matCellDef="let e">{{e.carrera}}</td></ng-container>
        <ng-container matColumnDef="correo"><th mat-header-cell *matHeaderCellDef>Correo</th><td mat-cell *matCellDef="let e">{{e.correo}}</td></ng-container>
        <tr mat-header-row *matHeaderRowDef="cols"></tr>
        <tr mat-row *matRowDef="let row; columns: cols;"></tr>
      </table>

      <h3 style="margin-top:24px">Registrar estudiante</h3>
      <form [formGroup]="form" (ngSubmit)="guardar()" style="display:flex;gap:12px;flex-wrap:wrap">
        <mat-form-field><mat-label>Código</mat-label><input matInput formControlName="codigo"></mat-form-field>
        <mat-form-field><mat-label>Nombres</mat-label><input matInput formControlName="nombres"></mat-form-field>
        <mat-form-field><mat-label>Apellidos</mat-label><input matInput formControlName="apellidos"></mat-form-field>
        <mat-form-field><mat-label>Carrera</mat-label><input matInput formControlName="carrera"></mat-form-field>
        <mat-form-field><mat-label>Correo</mat-label><input matInput formControlName="correo"></mat-form-field>
        <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid">Registrar</button>
      </form>
    </div>
  `
})
export class EstudiantesComponent implements OnInit {
  estudiantes: Estudiante[] = [];
  cols = ['codigo', 'nombre', 'carrera', 'correo'];
  form: FormGroup;

  constructor(private estudianteService: EstudianteService, private fb: FormBuilder) {
    this.form = this.fb.group({
      codigo: ['', Validators.required],
      nombres: ['', Validators.required],
      apellidos: ['', Validators.required],
      carrera: ['', Validators.required],
      correo: ['', [Validators.required, Validators.email]]
    });
  }

  ngOnInit() {
    this.estudianteService.listar().subscribe(e => this.estudiantes = e);
  }

  guardar() {
    this.estudianteService.registrar(this.form.value).subscribe(() => {
      this.form.reset();
      this.estudianteService.listar().subscribe(e => this.estudiantes = e);
    });
  }
}
