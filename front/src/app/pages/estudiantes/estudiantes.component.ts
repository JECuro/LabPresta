import { Component, DestroyRef, OnInit, ViewChild, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroupDirective, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { Estudiante, EstudianteForm, EstudianteService } from '../../services/estudiante.service';
import { Prestamo } from '../../services/prestamo.service';
import { NotificacionService } from '../../services/notificacion.service';
import { ignorarError } from '../../interceptors/ignorar-error';

@Component({
  selector: 'app-estudiantes',
  standalone: true,
  imports: [DatePipe, ReactiveFormsModule, MatTableModule, MatButtonModule, MatInputModule,
            MatFormFieldModule, MatIconModule, MatCardModule, MatTooltipModule],
  template: `
    <div class="pagina">
      <div class="pagina-titulo">
        <mat-icon color="primary">people</mat-icon>
        <div>
          <h1>Estudiantes</h1>
          <p>Estudiantes que pueden solicitar equipos</p>
        </div>
      </div>

      <!-- HU05 / HU06: registro y edición -->
      <mat-card class="tarjeta">
        <mat-card-header>
          <mat-card-title>{{ editando ? 'Editar estudiante ' + editando.codigo : 'Registrar estudiante' }}</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="guardar()">
            <div class="form-fila">
              <mat-form-field appearance="outline">
                <mat-label>Código</mat-label>
                <input matInput formControlName="codigo" placeholder="U20240001" maxlength="20">
                @if (editando) { <mat-hint>El código no se puede modificar</mat-hint> }
                @if (form.controls.codigo.hasError('required')) { <mat-error>El código es obligatorio</mat-error> }
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Nombres</mat-label>
                <input matInput formControlName="nombres" maxlength="80">
                @if (form.controls.nombres.hasError('required')) { <mat-error>Los nombres son obligatorios</mat-error> }
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Apellidos</mat-label>
                <input matInput formControlName="apellidos" maxlength="80">
                @if (form.controls.apellidos.hasError('required')) { <mat-error>Los apellidos son obligatorios</mat-error> }
              </mat-form-field>
            </div>
            <div class="form-fila">
              <mat-form-field appearance="outline">
                <mat-label>Carrera</mat-label>
                <input matInput formControlName="carrera" placeholder="Computación e Informática" maxlength="80">
                @if (form.controls.carrera.hasError('required')) { <mat-error>La carrera es obligatoria</mat-error> }
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Correo</mat-label>
                <input matInput type="email" formControlName="correo" placeholder="nombre@horizonte.edu.pe" maxlength="100">
                @if (form.controls.correo.hasError('required')) { <mat-error>El correo es obligatorio</mat-error> }
                @if (form.controls.correo.hasError('email')) { <mat-error>El correo no tiene un formato válido</mat-error> }
              </mat-form-field>
            </div>
            <div class="form-acciones">
              @if (editando) {
                <button mat-button type="button" (click)="cancelarEdicion()">Cancelar</button>
              }
              <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid || guardando">
                <mat-icon>save</mat-icon> Guardar
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>

      <!-- HU06: listado y búsqueda -->
      <mat-card class="tarjeta">
        <mat-card-content>
          <mat-form-field appearance="outline" class="buscador">
            <mat-label>Buscar estudiante</mat-label>
            <mat-icon matPrefix>search</mat-icon>
            <input matInput [formControl]="busqueda" placeholder="Código, nombres o apellidos">
          </mat-form-field>

          <div class="tabla-contenedor">
            <table mat-table [dataSource]="estudiantes">
              <ng-container matColumnDef="codigo">
                <th mat-header-cell *matHeaderCellDef>Código</th>
                <td mat-cell *matCellDef="let e">{{ e.codigo }}</td>
              </ng-container>
              <ng-container matColumnDef="nombre">
                <th mat-header-cell *matHeaderCellDef>Estudiante</th>
                <td mat-cell *matCellDef="let e">{{ e.apellidos }}, {{ e.nombres }}</td>
              </ng-container>
              <ng-container matColumnDef="carrera">
                <th mat-header-cell *matHeaderCellDef>Carrera</th>
                <td mat-cell *matCellDef="let e">{{ e.carrera }}</td>
              </ng-container>
              <ng-container matColumnDef="correo">
                <th mat-header-cell *matHeaderCellDef>Correo</th>
                <td mat-cell *matCellDef="let e">{{ e.correo }}</td>
              </ng-container>
              <ng-container matColumnDef="acciones">
                <th mat-header-cell *matHeaderCellDef></th>
                <td mat-cell *matCellDef="let e" class="acciones-celda">
                  <button mat-icon-button color="primary" matTooltip="Editar" (click)="editar(e)">
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button mat-icon-button matTooltip="Ver historial de préstamos" (click)="verHistorial(e)">
                    <mat-icon>history</mat-icon>
                  </button>
                </td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="columnas"></tr>
              <tr mat-row *matRowDef="let row; columns: columnas"
                  [class.fila-seleccionada]="row.id === editando?.id || row.id === seleccionado?.id"></tr>
              <tr class="mat-row" *matNoDataRow>
                <td class="sin-datos" [attr.colspan]="columnas.length">
                  {{ busqueda.value ? 'No hay estudiantes que coincidan con la búsqueda' : 'Aún no hay estudiantes registrados' }}
                </td>
              </tr>
            </table>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- HU11: historial de préstamos -->
      @if (seleccionado) {
        <mat-card class="tarjeta" id="historial">
          <mat-card-header>
            <mat-icon mat-card-avatar color="primary">history</mat-icon>
            <mat-card-title>Historial de {{ seleccionado.nombres }} {{ seleccionado.apellidos }}</mat-card-title>
            <mat-card-subtitle>
              {{ seleccionado.codigo }} · {{ historial.length }} préstamo(s) ·
              {{ contar('ACTIVO') }} activo(s) · {{ contar('VENCIDO') }} vencido(s) · {{ contar('DEVUELTO') }} devuelto(s)
            </mat-card-subtitle>
            <span class="espaciador"></span>
            <button mat-icon-button matTooltip="Cerrar historial" (click)="seleccionado = null">
              <mat-icon>close</mat-icon>
            </button>
          </mat-card-header>
          <mat-card-content>
            <div class="tabla-contenedor">
              <table mat-table [dataSource]="historial">
                <ng-container matColumnDef="equipo">
                  <th mat-header-cell *matHeaderCellDef>Equipo</th>
                  <td mat-cell *matCellDef="let p">{{ p.equipo.codigo }} - {{ p.equipo.nombre }}</td>
                </ng-container>
                <ng-container matColumnDef="fechaPrestamo">
                  <th mat-header-cell *matHeaderCellDef>Préstamo</th>
                  <td mat-cell *matCellDef="let p">{{ p.fechaPrestamo | date: 'dd/MM/yyyy' }}</td>
                </ng-container>
                <ng-container matColumnDef="fechaLimite">
                  <th mat-header-cell *matHeaderCellDef>Fecha límite</th>
                  <td mat-cell *matCellDef="let p">{{ p.fechaLimite | date: 'dd/MM/yyyy' }}</td>
                </ng-container>
                <ng-container matColumnDef="fechaDevolucion">
                  <th mat-header-cell *matHeaderCellDef>Devolución</th>
                  <td mat-cell *matCellDef="let p">{{ p.fechaDevolucion ? (p.fechaDevolucion | date: 'dd/MM/yyyy') : '—' }}</td>
                </ng-container>
                <ng-container matColumnDef="estado">
                  <th mat-header-cell *matHeaderCellDef>Estado</th>
                  <td mat-cell *matCellDef="let p"><span class="estado estado-{{ p.estado }}">{{ p.estado }}</span></td>
                </ng-container>
                <tr mat-header-row *matHeaderRowDef="columnasHistorial"></tr>
                <tr mat-row *matRowDef="let row; columns: columnasHistorial" [class.fila-vencida]="row.estado === 'VENCIDO'"></tr>
                <tr class="mat-row" *matNoDataRow>
                  <td class="sin-datos" [attr.colspan]="columnasHistorial.length">El estudiante aún no tiene préstamos</td>
                </tr>
              </table>
            </div>
          </mat-card-content>
        </mat-card>
      }
    </div>
  `,
  styles: [`
    #historial mat-card-header { align-items: center; }
    #historial [mat-card-avatar] { display: flex; align-items: center; justify-content: center; }
    .espaciador { flex: 1; }
  `]
})
export class EstudiantesComponent implements OnInit {
  @ViewChild(FormGroupDirective) private formDirective!: FormGroupDirective;
  private fb = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);

  estudiantes: Estudiante[] = [];
  columnas = ['codigo', 'nombre', 'carrera', 'correo', 'acciones'];
  columnasHistorial = ['equipo', 'fechaPrestamo', 'fechaLimite', 'fechaDevolucion', 'estado'];
  editando: Estudiante | null = null;
  seleccionado: Estudiante | null = null;
  historial: Prestamo[] = [];
  guardando = false;

  busqueda = new FormControl('', { nonNullable: true });
  form = this.fb.nonNullable.group({
    codigo: ['', [Validators.required, Validators.maxLength(20)]],
    nombres: ['', [Validators.required, Validators.maxLength(80)]],
    apellidos: ['', [Validators.required, Validators.maxLength(80)]],
    carrera: ['', [Validators.required, Validators.maxLength(80)]],
    correo: ['', [Validators.required, Validators.email, Validators.maxLength(100)]]
  });

  constructor(
    private estudianteService: EstudianteService,
    private notificacion: NotificacionService
  ) {}

  ngOnInit(): void {
    this.cargar();
    this.busqueda.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.cargar());
  }

  cargar(): void {
    this.estudianteService.listar(this.busqueda.value).subscribe({ next: e => this.estudiantes = e, error: ignorarError });
  }

  guardar(): void {
    if (this.form.invalid) return;
    const datos: EstudianteForm = this.form.getRawValue();
    const editando = this.editando;
    const operacion = editando
      ? this.estudianteService.editar(editando.id, datos)
      : this.estudianteService.registrar(datos);

    this.guardando = true;
    operacion.subscribe({
      next: est => {
        this.notificacion.exito(editando ? `Estudiante ${est.codigo} actualizado` : `Estudiante ${est.codigo} registrado`);
        if (this.seleccionado?.id === est.id) this.seleccionado = est;
        this.cancelarEdicion();
        this.cargar();
      },
      error: () => this.guardando = false
    });
  }

  editar(est: Estudiante): void {
    this.editando = est;
    this.form.reset({
      codigo: est.codigo,
      nombres: est.nombres,
      apellidos: est.apellidos,
      carrera: est.carrera,
      correo: est.correo
    });
    this.form.controls.codigo.disable();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarEdicion(): void {
    this.editando = null;
    this.guardando = false;
    this.form.controls.codigo.enable();
    // resetForm limpia también el estado "enviado" para que no se marquen errores en el formulario vacío
    this.formDirective.resetForm();
  }

  verHistorial(est: Estudiante): void {
    this.estudianteService.historial(est.id).subscribe({
      next: h => {
        this.seleccionado = est;
        this.historial = h;
        setTimeout(() => document.getElementById('historial')?.scrollIntoView({ behavior: 'smooth' }));
      },
      error: ignorarError
    });
  }

  contar(estado: Prestamo['estado']): number {
    return this.historial.filter(p => p.estado === estado).length;
  }
}
