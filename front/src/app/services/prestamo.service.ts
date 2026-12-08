import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Prestamo {
  id?: number;
  estudiante: { id: number; nombres: string; apellidos: string; codigo: string };
  equipo: { id: number; nombre: string; codigo: string };
  fechaPrestamo: string;
  fechaLimite: string;
  fechaDevolucion?: string;
  estado: 'ACTIVO' | 'DEVUELTO' | 'VENCIDO';
}

@Injectable({ providedIn: 'root' })
export class PrestamoService {
  private url = `${environment.apiUrl}/prestamos`;

  constructor(private http: HttpClient) {}

  listar(estado?: string): Observable<Prestamo[]> {
    return this.http.get<Prestamo[]>(this.url, { params: estado ? { estado } : {} });
  }

  registrar(estudianteId: number, equipoId: number): Observable<Prestamo> {
    return this.http.post<Prestamo>(this.url, { estudianteId, equipoId });
  }

  registrarDevolucion(id: number): Observable<Prestamo> {
    return this.http.patch<Prestamo>(`${this.url}/${id}/devolucion`, {});
  }
}
