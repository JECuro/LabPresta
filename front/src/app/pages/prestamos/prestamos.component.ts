import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { AbstractControl, FormBuilder, FormGroupDirective, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { filter, forkJoin, map, startWith } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { Prestamo, PrestamoService } from '../../services/prestamo.service';
import { Estudiante, EstudianteService } from '../../services/estudiante.service';
import { Equipo, EquipoService } from '../../services/equipo.service';
import { NotificacionService } from '../../services/notificacion.service';
import { ConfirmarDialogComponent, ConfirmarDialogData } from '../../shared/confirmar-dialog.component';
import { ignorarError } from '../../interceptors/ignorar-error';

const PLAZO_DIAS = 3; // RN05
const MS_POR_DIA = 24 * 60 * 60 * 1000;

/** El estudiante debe elegirse de la lista, no basta con escribir texto. */
function estudianteSeleccionado(control: AbstractControl): ValidationErrors | null {
  const valor = control.value;
  return valor && typeof valor === 'object' ? null : { seleccion: true };
}

@Component({
  selector: 'app-prestamos',
  standalone: true,
  imports: [DatePipe, NgTemplateOutlet, ReactiveFormsModule, MatTableModule, MatButtonModule, MatInputModule, MatFormFieldModule,
            MatTabsModule, MatIconModule, MatCardModule, MatSelectModule, MatAutocompleteModule,
            MatTooltipModule, MatDialogModule],
  template: `
    <div class="pagina">
      <div class="pagina-titulo">
        <mat-icon color="primary">assignment</mat-icon>
        <div>
          <h1>Préstamos</h1>
          <p>Entrega y devolución de equipos</p>
        </div>
      </div>

      <!-- HU07: registro de préstamo -->
      <mat-card class="tarjeta">
        <mat-card-header>
          <mat-card-title>Registrar préstamo</mat-card-title>
          <mat-card-subtitle>Plazo máximo de {{ plazoDias }} días · fecha límite: {{ fechaLimite | date: 'EEEE dd/MM/yyyy' }}</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="registrar()">
            <div class="form-fila">
              <mat-form-field appearance="outline">
                <mat-label>Estudiante</mat-label>
                <mat-icon matPrefix>person_search</mat-icon>
                <input matInput formControlName="estudiante" [matAutocomplete]="autoEstudiante"
                       placeholder="Escriba código, nombres o apellidos">
                <mat-autocomplete #autoEstudiante="matAutocomplete" [displayWith]="mostrarEstudiante">
                  @for (e of estudiantesFiltrados(); track e.id) {
                    <mat-option [value]="e">{{ e.codigo }} - {{ e.nombres }} {{ e.apellidos }}</mat-option>
                  } @empty {
                    <mat-option disabled>No se encontraron estudiantes</mat-option>
                  }
                </mat-autocomplete>
                @if (form.controls.estudiante.hasError('seleccion')) { <mat-error>Seleccione un estudiante de la lista</mat-error> }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Equipo</mat-label>
                <mat-select formControlName="equipoId">
                  @for (e of equiposDisponibles; track e.id) {
                    <mat-option [value]="e.id">{{ e.codigo }} - {{ e.nombre }} ({{ e.stockDisponible }} disp.)</mat-option>
                  } @empty {
                    <mat-option disabled>No hay equipos con stock disponible</mat-option>
                  }
                </mat-select>
                <mat-hint>Solo se muestran equipos activos con stock disponible</mat-hint>
                @if (form.controls.equipoId.hasError('required')) { <mat-error>Seleccione un equipo</mat-error> }
              </mat-form-field>
            </div>
            <div class="form-acciones">
              <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid || guardando">
                <mat-icon>add_task</mat-icon> Registrar préstamo
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>

      <!-- HU08, HU09, HU10: activos, vencidos y devueltos -->
      <mat-card class="tarjeta">
        <mat-tab-group [(selectedIndex)]="pestana" animationDuration="150ms">
          <mat-tab [label]="'Activos (' + activos.length + ')'">
            <ng-container *ngTemplateOutlet="tabla; context: { datos: activos, columnas: columnasActivos, vacio: 'No hay préstamos activos' }"></ng-container>
          </mat-tab>
          <mat-tab [label]="'Vencidos (' + vencidos.length + ')'">
            <ng-container *ngTemplateOutlet="tabla; context: { datos: vencidos, columnas: columnasVencidos, vacio: 'No hay préstamos vencidos' }"></ng-container>
          </mat-tab>
          <mat-tab [label]="'Devueltos (' + devueltos.length + ')'">
            <ng-container *ngTemplateOutlet="tabla; context: { datos: devueltos, columnas: columnasDevueltos, vacio: 'Aún no hay devoluciones registradas' }"></ng-container>
          </mat-tab>
        </mat-tab-group>
      </mat-card>

      <ng-template #tabla let-datos="datos" let-columnas="columnas" let-vacio="vacio">
        <div class="tabla-contenedor">
          <table mat-table [dataSource]="datos">
            <ng-container matColumnDef="estudiante">
              <th mat-header-cell *matHeaderCellDef>Estudiante</th>
              <td mat-cell *matCellDef="let p">
                {{ p.estudiante.nombres }} {{ p.estudiante.apellidos }}
                <div class="texto-secundario">{{ p.estudiante.codigo }}</div>
              </td>
            </ng-container>
            <ng-container matColumnDef="equipo">
              <th mat-header-cell *matHeaderCellDef>Equipo</th>
              <td mat-cell *matCellDef="let p">
                {{ p.equipo.nombre }}
                <div class="texto-secundario">{{ p.equipo.codigo }}</div>
              </td>
            </ng-container>
            <ng-container matColumnDef="fechaPrestamo">
              <th mat-header-cell *matHeaderCellDef>Préstamo</th>
              <td mat-cell *matCellDef="let p">{{ p.fechaPrestamo | date: 'dd/MM/yyyy' }}</td>
            </ng-container>
            <ng-container matColumnDef="fechaLimite">
              <th mat-header-cell *matHeaderCellDef>Fecha límite</th>
              <td mat-cell *matCellDef="let p">{{ p.fechaLimite | date: 'dd/MM/yyyy' }}</td>
            </ng-container>
            <ng-container matColumnDef="atraso">
              <th mat-header-cell *matHeaderCellDef>Atraso</th>
              <td mat-cell *matCellDef="let p"><span class="estado estado-VENCIDO">{{ diasAtraso(p) }} día(s)</span></td>
            </ng-container>
            <ng-container matColumnDef="fechaDevolucion">
              <th mat-header-cell *matHeaderCellDef>Devolución</th>
              <td mat-cell *matCellDef="let p">{{ p.fechaDevolucion | date: 'dd/MM/yyyy' }}</td>
            </ng-container>
            <ng-container matColumnDef="estado">
              <th mat-header-cell *matHeaderCellDef>Estado</th>
              <td mat-cell *matCellDef="let p"><span class="estado estado-{{ p.estado }}">{{ p.estado }}</span></td>
            </ng-container>
            <ng-container matColumnDef="accion">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let p" class="acciones-celda">
                <button mat-stroked-button color="primary" (click)="devolver(p)">
                  <mat-icon>assignment_return</mat-icon> Devolver
                </button>
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="columnas"></tr>
            <tr mat-row *matRowDef="let row; columns: columnas" [class.fila-vencida]="row.estado === 'VENCIDO'"></tr>
            <tr class="mat-row" *matNoDataRow>
              <td class="sin-datos" [attr.colspan]="columnas.length">{{ vacio }}</td>
            </tr>
          </table>
        </div>
      </ng-template>
    </div>
  `
})
export class PrestamosComponent implements OnInit {
  @ViewChild(FormGroupDirective) private formDirective!: FormGroupDirective;
  private fb = inject(FormBuilder);

  readonly plazoDias = PLAZO_DIAS;
  activos: Prestamo[] = [];
  vencidos: Prestamo[] = [];
  devueltos: Prestamo[] = [];
  estudiantes: Estudiante[] = [];
  equiposDisponibles: Equipo[] = [];
  pestana = 0;
  guardando = false;

  columnasActivos = ['estudiante', 'equipo', 'fechaPrestamo', 'fechaLimite', 'estado', 'accion'];
  columnasVencidos = ['estudiante', 'equipo', 'fechaPrestamo', 'fechaLimite', 'atraso', 'accion'];
  columnasDevueltos = ['estudiante', 'equipo', 'fechaPrestamo', 'fechaLimite', 'fechaDevolucion', 'estado'];

  form = this.fb.group({
    estudiante: this.fb.control<Estudiante | string | null>(null, [Validators.required, estudianteSeleccionado]),
    equipoId: this.fb.control<number | null>(null, Validators.required)
  });

  estudiantesFiltrados = toSignal(
    this.form.controls.estudiante.valueChanges.pipe(
      startWith(''),
      map(valor => this.filtrarEstudiantes(valor))
    ),
    { initialValue: [] as Estudiante[] }
  );

  constructor(
    private prestamoService: PrestamoService,
    private estudianteService: EstudianteService,
    private equipoService: EquipoService,
    private notificacion: NotificacionService,
    private dialog: MatDialog
  ) {}

  get fechaLimite(): Date {
    const hoy = new Date();
    return new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + PLAZO_DIAS);
  }

  ngOnInit(): void {
    this.estudianteService.listar().subscribe({
      next: e => {
        this.estudiantes = e;
        // refresca las opciones del autocompletado con la lista ya cargada
        this.form.controls.estudiante.setValue(this.form.controls.estudiante.value);
      },
      error: ignorarError
    });
    this.cargar();
  }

  cargar(): void {
    forkJoin({
      activos: this.prestamoService.listar('ACTIVO'),
      vencidos: this.prestamoService.listar('VENCIDO'),
      devueltos: this.prestamoService.listar('DEVUELTO'),
      equipos: this.equipoService.listar()
    }).subscribe({
      next: r => {
        this.activos = r.activos;
        this.vencidos = r.vencidos;
        this.devueltos = r.devueltos;
        // RN02: solo se ofrecen equipos activos con stock disponible
        this.equiposDisponibles = r.equipos.filter(e => e.estado === 'ACTIVO' && e.stockDisponible > 0);
      },
      error: ignorarError
    });
  }

  registrar(): void {
    const { estudiante, equipoId } = this.form.getRawValue();
    if (this.form.invalid || !estudiante || typeof estudiante === 'string' || equipoId == null) return;

    this.guardando = true;
    this.prestamoService.registrar(estudiante.id, equipoId).subscribe({
      next: p => {
        this.notificacion.exito(`Préstamo registrado: ${p.equipo.codigo} para ${p.estudiante.nombres} ${p.estudiante.apellidos}`);
        // resetForm limpia también el estado "enviado" para que no se marquen errores en el formulario vacío
        this.formDirective.resetForm({ estudiante: '', equipoId: null });
        this.guardando = false;
        this.pestana = 0;
        this.cargar();
      },
      error: () => this.guardando = false
    });
  }

  devolver(prestamo: Prestamo): void {
    const data: ConfirmarDialogData = {
      titulo: 'Registrar devolución',
      mensaje: `¿Confirma la devolución de ${prestamo.equipo.codigo} - ${prestamo.equipo.nombre} `
        + `por ${prestamo.estudiante.nombres} ${prestamo.estudiante.apellidos}?`,
      confirmar: 'Registrar devolución'
    };
    this.dialog.open(ConfirmarDialogComponent, { data, width: '440px' })
      .afterClosed()
      .pipe(filter(Boolean))
      .subscribe(() => {
        this.prestamoService.registrarDevolucion(prestamo.id).subscribe({
          next: () => {
            this.notificacion.exito(`Devolución registrada: ${prestamo.equipo.codigo}`);
            this.cargar();
          },
          error: ignorarError
        });
      });
  }

  diasAtraso(prestamo: Prestamo): number {
    const [a, m, d] = prestamo.fechaLimite.split('-').map(Number);
    const hoy = new Date();
    const inicioHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    return Math.max(0, Math.round((inicioHoy.getTime() - new Date(a, m - 1, d).getTime()) / MS_POR_DIA));
  }

  mostrarEstudiante(e: Estudiante | string | null): string {
    if (!e) return '';
    return typeof e === 'string' ? e : `${e.codigo} - ${e.nombres} ${e.apellidos}`;
  }

  private filtrarEstudiantes(valor: Estudiante | string | null): Estudiante[] {
    const texto = (typeof valor === 'string' ? valor : valor ? this.mostrarEstudiante(valor) : '').toLowerCase().trim();
    const lista = texto
      ? this.estudiantes.filter(e => `${e.codigo} ${e.nombres} ${e.apellidos}`.toLowerCase().includes(texto))
      : this.estudiantes;
    return lista.slice(0, 50);
  }
}
