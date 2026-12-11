import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import type { Prestamo } from './prestamo.service';

export interface Estudiante {
  id: number;
  codigo: string;
  nombres: string;
  apellidos: string;
  carrera: string;
  correo: string;
}

export type EstudianteForm = Omit<Estudiante, 'id'>;

@Injectable({ providedIn: 'root' })
export class EstudianteService {
  private url = `${environment.apiUrl}/estudiantes`;

  constructor(private http: HttpClient) {}

  listar(q?: string): Observable<Estudiante[]> {
    const params = q?.trim() ? new HttpParams().set('q', q.trim()) : undefined;
    return this.http.get<Estudiante[]>(this.url, { params });
  }

  registrar(est: EstudianteForm): Observable<Estudiante> {
    return this.http.post<Estudiante>(this.url, est);
  }

  editar(id: number, est: EstudianteForm): Observable<Estudiante> {
    return this.http.put<Estudiante>(`${this.url}/${id}`, est);
  }

  historial(id: number): Observable<Prestamo[]> {
    return this.http.get<Prestamo[]>(`${this.url}/${id}/prestamos`);
  }
}
