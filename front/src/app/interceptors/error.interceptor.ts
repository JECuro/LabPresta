import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificacionService } from '../services/notificacion.service';

/**
 * Captura los errores HTTP y muestra al usuario el mensaje que envía el backend
 * con el formato {"error": "mensaje"}.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notificacion = inject(NotificacionService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      notificacion.error(mensajeDeError(err));
      return throwError(() => err);
    })
  );
};

function mensajeDeError(err: HttpErrorResponse): string {
  if (err.status === 0) {
    return 'No se pudo conectar con el servidor. Verifique que el backend esté en ejecución.';
  }
  // 502, 503 y 504 los genera nginx o el proxy cuando el backend aún no arranca o está caído
  if (err.status === 502 || err.status === 503 || err.status === 504) {
    return 'El servidor no está disponible en este momento. Intente nuevamente en unos segundos.';
  }
  const mensaje = err.error?.error;
  if (typeof mensaje === 'string' && mensaje.length > 0) {
    return mensaje;
  }
  return err.status >= 500 ? 'Ocurrió un error inesperado' : `Error ${err.status} al procesar la solicitud`;
}
