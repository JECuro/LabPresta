import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

/** Mensajes breves al usuario (éxito o error) en la parte inferior de la pantalla. */
@Injectable({ providedIn: 'root' })
export class NotificacionService {
  constructor(private snackBar: MatSnackBar) {}

  exito(mensaje: string): void {
    this.snackBar.open(mensaje, 'Cerrar', { duration: 3000, panelClass: 'snack-exito' });
  }

  error(mensaje: string): void {
    this.snackBar.open(mensaje, 'Cerrar', { duration: 6000, panelClass: 'snack-error' });
  }
}
