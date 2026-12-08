import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Estudiante {
  id?: number;
  codigo: string;
  nombres: string;
  apellidos: string;
  carrera: string;
  correo: string;
}

@Injectable({ providedIn: 'root' })
export class EstudianteService {
  private url = `${environment.apiUrl}/estudiantes`;

  constructor(private http: HttpClient) {}

  listar(): Observable<Estudiante[]> {
    return this.http.get<Estudiante[]>(this.url);
  }

  registrar(est: Estudiante): Observable<Estudiante> {
    return this.http.post<Estudiante>(this.url, est);
  }

  editar(id: number, est: Estudiante): Observable<Estudiante> {
    return this.http.put<Estudiante>(`${this.url}/${id}`, est);
  }
}
