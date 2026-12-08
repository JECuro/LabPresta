import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ResumenPanel {
  totalEquipos: number;
  unidadesDisponibles: number;
  prestamosActivos: number;
  prestamosVencidos: number;
}

@Injectable({ providedIn: 'root' })
export class PanelService {
  constructor(private http: HttpClient) {}

  resumen(): Observable<ResumenPanel> {
    return this.http.get<ResumenPanel>(`${environment.apiUrl}/panel/resumen`);
  }
}
