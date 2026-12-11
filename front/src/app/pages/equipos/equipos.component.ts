import { Component, DestroyRef, OnInit, ViewChild, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroupDirective, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { debounceTime, distinctUntilChanged, filter } from 'rxjs';
import { Equipo, EquipoForm, EquipoService } from '../../services/equipo.service';
import { NotificacionService } from '../../services/notificacion.service';
import { ConfirmarDialogComponent, ConfirmarDialogData } from '../../shared/confirmar-dialog.component';
import { ignorarError } from '../../interceptors/ignorar-error';

@Component({
  selector: 'app-equipos',
  standalone: true,
  imports: [ReactiveFormsModule, MatTableModule, MatButtonModule, MatInputModule, MatFormFieldModule,
            MatIconModule, MatCardModule, MatTooltipModule, MatDialogModule],
  template: `
    <div class="pagina">
      <div class="pagina-titulo">
        <mat-icon color="primary">devices</mat-icon>
        <div>
          <h1>Equipos</h1>
          <p>Inventario de equipos del laboratorio</p>
        </div>
      </div>

      <!-- HU01 / HU03: registro y edición -->
      <mat-card class="tarjeta">
        <mat-card-header>
          <mat-card-title>{{ editando ? 'Editar equipo ' + editando.codigo : 'Registrar equipo' }}</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="guardar()">
            <div class="form-fila">
              <mat-form-field appearance="outline">
                <mat-label>Código</mat-label>
                <input matInput formControlName="codigo" placeholder="LAP-001" maxlength="30">
                @if (editando) { <mat-hint>El código no se puede modificar</mat-hint> }
                @if (form.controls.codigo.hasError('required')) { <mat-error>El código es obligatorio</mat-error> }
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Nombre</mat-label>
                <input matInput formControlName="nombre" placeholder="Laptop Lenovo ThinkPad" maxlength="100">
                @if (form.controls.nombre.hasError('required')) { <mat-error>El nombre es obligatorio</mat-error> }
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Categoría</mat-label>
                <input matInput formControlName="categoria" placeholder="Laptops" maxlength="50">
                @if (form.controls.categoria.hasError('required')) { <mat-error>La categoría es obligatoria</mat-error> }
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Stock total</mat-label>
                <input matInput type="number" formControlName="stockTotal" min="1" step="1">
                @if (editando) { <mat-hint>Prestados: {{ editando.stockTotal - editando.stockDisponible }}</mat-hint> }
                @if (form.controls.stockTotal.hasError('required')) { <mat-error>El stock es obligatorio</mat-error> }
                @if (form.controls.stockTotal.hasError('min')) { <mat-error>Debe ser al menos 1</mat-error> }
                @if (form.controls.stockTotal.hasError('pattern')) { <mat-error>Debe ser un número entero</mat-error> }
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

      <!-- HU02 / HU04: listado, búsqueda y baja -->
      <mat-card class="tarjeta">
        <mat-card-content>
          <mat-form-field appearance="outline" class="buscador">
            <mat-label>Buscar equipo</mat-label>
            <mat-icon matPrefix>search</mat-icon>
            <input matInput [formControl]="busqueda" placeholder="Código, nombre o categoría">
          </mat-form-field>

          <div class="tabla-contenedor">
            <table mat-table [dataSource]="equipos">
              <ng-container matColumnDef="codigo">
                <th mat-header-cell *matHeaderCellDef>Código</th>
                <td mat-cell *matCellDef="let e">{{ e.codigo }}</td>
              </ng-container>
              <ng-container matColumnDef="nombre">
                <th mat-header-cell *matHeaderCellDef>Nombre</th>
                <td mat-cell *matCellDef="let e">{{ e.nombre }}</td>
              </ng-container>
              <ng-container matColumnDef="categoria">
                <th mat-header-cell *matHeaderCellDef>Categoría</th>
                <td mat-cell *matCellDef="let e">{{ e.categoria }}</td>
              </ng-container>
              <ng-container matColumnDef="disponible">
                <th mat-header-cell *matHeaderCellDef>Disponible</th>
                <td mat-cell *matCellDef="let e">
                  <span [class.stock-agotado]="e.estado === 'ACTIVO' && e.stockDisponible === 0">{{ e.stockDisponible }}</span>
                </td>
              </ng-container>
              <ng-container matColumnDef="total">
                <th mat-header-cell *matHeaderCellDef>Total</th>
                <td mat-cell *matCellDef="let e">{{ e.stockTotal }}</td>
              </ng-container>
              <ng-container matColumnDef="estado">
                <th mat-header-cell *matHeaderCellDef>Estado</th>
                <td mat-cell *matCellDef="let e">
                  <span class="estado estado-{{ e.estado }}">{{ e.estado === 'BAJA' ? 'De baja' : 'Activo' }}</span>
                </td>
              </ng-container>
              <ng-container matColumnDef="acciones">
                <th mat-header-cell *matHeaderCellDef></th>
                <td mat-cell *matCellDef="let e" class="acciones-celda">
                  <button mat-icon-button color="primary" matTooltip="Editar" (click)="editar(e)" [disabled]="e.estado === 'BAJA'">
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button mat-icon-button color="warn" matTooltip="Dar de baja" (click)="darDeBaja(e)" [disabled]="e.estado === 'BAJA'">
                    <mat-icon>block</mat-icon>
                  </button>
                </td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="columnas"></tr>
              <tr mat-row *matRowDef="let row; columns: columnas"
                  [class.fila-inactiva]="row.estado === 'BAJA'"
                  [class.fila-seleccionada]="row.id === editando?.id"></tr>
              <tr class="mat-row" *matNoDataRow>
                <td class="sin-datos" [attr.colspan]="columnas.length">
                  {{ busqueda.value ? 'No hay equipos que coincidan con la búsqueda' : 'Aún no hay equipos registrados' }}
                </td>
              </tr>
            </table>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class EquiposComponent implements OnInit {
  @ViewChild(FormGroupDirective) private formDirective!: FormGroupDirective;
  private fb = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);

  equipos: Equipo[] = [];
  columnas = ['codigo', 'nombre', 'categoria', 'disponible', 'total', 'estado', 'acciones'];
  editando: Equipo | null = null;
  guardando = false;

  busqueda = new FormControl('', { nonNullable: true });
  form = this.fb.nonNullable.group({
    codigo: ['', [Validators.required, Validators.maxLength(30)]],
    nombre: ['', [Validators.required, Validators.maxLength(100)]],
    categoria: ['', [Validators.required, Validators.maxLength(50)]],
    stockTotal: [1, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]]
  });

  constructor(
    private equipoService: EquipoService,
    private notificacion: NotificacionService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.cargar();
    this.busqueda.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.cargar());
  }

  cargar(): void {
    this.equipoService.listar(this.busqueda.value).subscribe({ next: e => this.equipos = e, error: ignorarError });
  }

  guardar(): void {
    if (this.form.invalid) return;
    // getRawValue incluye el código aunque esté deshabilitado en modo edición
    const datos: EquipoForm = this.form.getRawValue();
    const editando = this.editando;
    const operacion = editando
      ? this.equipoService.editar(editando.id, datos)
      : this.equipoService.registrar(datos);

    this.guardando = true;
    operacion.subscribe({
      next: equipo => {
        this.notificacion.exito(editando ? `Equipo ${equipo.codigo} actualizado` : `Equipo ${equipo.codigo} registrado`);
        this.cancelarEdicion();
        this.cargar();
      },
      error: () => this.guardando = false
    });
  }

  editar(equipo: Equipo): void {
    this.editando = equipo;
    this.form.reset({
      codigo: equipo.codigo,
      nombre: equipo.nombre,
      categoria: equipo.categoria,
      stockTotal: equipo.stockTotal
    });
    this.form.controls.codigo.disable();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarEdicion(): void {
    this.editando = null;
    this.guardando = false;
    this.form.controls.codigo.enable();
    // resetForm limpia también el estado "enviado" para que no se marquen errores en el formulario vacío
    this.formDirective.resetForm({ codigo: '', nombre: '', categoria: '', stockTotal: 1 });
  }

  darDeBaja(equipo: Equipo): void {
    const data: ConfirmarDialogData = {
      titulo: 'Dar de baja equipo',
      mensaje: `¿Desea dar de baja el equipo ${equipo.codigo} - ${equipo.nombre}? Ya no estará disponible para préstamos.`,
      confirmar: 'Dar de baja'
    };
    this.dialog.open(ConfirmarDialogComponent, { data, width: '420px' })
      .afterClosed()
      .pipe(filter(Boolean))
      .subscribe(() => {
        this.equipoService.darDeBaja(equipo.id).subscribe({
          next: () => {
            this.notificacion.exito(`Equipo ${equipo.codigo} dado de baja`);
            if (this.editando?.id === equipo.id) this.cancelarEdicion();
            this.cargar();
          },
          error: ignorarError
        });
      });
  }
}
