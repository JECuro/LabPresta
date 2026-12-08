import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Equipo {
  id?: number;
  codigo: string;
  nombre: string;
  categoria: string;
  stockTotal: number;
  stockDisponible?: number;
  estado?: 'ACTIVO' | 'BAJA';
}

@Injectable({ providedIn: 'root' })
export class EquipoService {
  private url = `${environment.apiUrl}/equipos`;

  constructor(private http: HttpClient) {}

  listar(q?: string): Observable<Equipo[]> {
    return this.http.get<Equipo[]>(this.url, { params: q ? { q } : {} });
  }

  registrar(equipo: Equipo): Observable<Equipo> {
    return this.http.post<Equipo>(this.url, equipo);
  }

  editar(id: number, equipo: Equipo): Observable<Equipo> {
    return this.http.put<Equipo>(`${this.url}/${id}`, equipo);
  }

  darDeBaja(id: number): Observable<void> {
    return this.http.patch<void>(`${this.url}/${id}/baja`, {});
  }
}
