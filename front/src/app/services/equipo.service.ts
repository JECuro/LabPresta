import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export type EstadoEquipo = 'ACTIVO' | 'BAJA';

export interface Equipo {
  id: number;
  codigo: string;
  nombre: string;
  categoria: string;
  stockTotal: number;
  stockDisponible: number;
  estado: EstadoEquipo;
}

/** Datos que se envían al registrar o editar (el stock disponible y el estado los calcula el backend). */
export interface EquipoForm {
  codigo: string;
  nombre: string;
  categoria: string;
  stockTotal: number;
}

@Injectable({ providedIn: 'root' })
export class EquipoService {
  private url = `${environment.apiUrl}/equipos`;

  constructor(private http: HttpClient) {}

  listar(q?: string): Observable<Equipo[]> {
    const params = q?.trim() ? new HttpParams().set('q', q.trim()) : undefined;
    return this.http.get<Equipo[]>(this.url, { params });
  }

  registrar(equipo: EquipoForm): Observable<Equipo> {
    return this.http.post<Equipo>(this.url, equipo);
  }

  editar(id: number, equipo: EquipoForm): Observable<Equipo> {
    return this.http.put<Equipo>(`${this.url}/${id}`, equipo);
  }

  darDeBaja(id: number): Observable<Equipo> {
    return this.http.patch<Equipo>(`${this.url}/${id}/baja`, {});
  }
}
