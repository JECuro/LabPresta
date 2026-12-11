import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Equipo } from './equipo.service';
import type { Estudiante } from './estudiante.service';

export type EstadoPrestamo = 'ACTIVO' | 'DEVUELTO' | 'VENCIDO';

export interface Prestamo {
  id: number;
  estudiante: Estudiante;
  equipo: Equipo;
  fechaPrestamo: string;
  fechaLimite: string;
  fechaDevolucion: string | null;
  estado: EstadoPrestamo;
}

@Injectable({ providedIn: 'root' })
export class PrestamoService {
  private url = `${environment.apiUrl}/prestamos`;

  constructor(private http: HttpClient) {}

  listar(estado?: EstadoPrestamo): Observable<Prestamo[]> {
    const params = estado ? new HttpParams().set('estado', estado) : undefined;
    return this.http.get<Prestamo[]>(this.url, { params });
  }

  registrar(estudianteId: number, equipoId: number): Observable<Prestamo> {
    return this.http.post<Prestamo>(this.url, { estudianteId, equipoId });
  }

  registrarDevolucion(id: number): Observable<Prestamo> {
    return this.http.patch<Prestamo>(`${this.url}/${id}/devolucion`, {});
  }
}
