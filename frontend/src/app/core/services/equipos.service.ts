import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

const API_URL = 'http://localhost:3000/api';

export interface Equipo {
  id: number;
  nombre: string;
  descripcion: string | null;
  categoria: string;
  codigo_inventario: string;
  estado: 'DISPONIBLE' | 'RESERVADO' | 'PRESTADO' | 'INACTIVO';
  fecha_registro: string;
  encargado_id: number;
  encargado: string;
}

interface RespuestaEquipos {
  total: number;
  equipos: Equipo[];
}

@Injectable({
  providedIn: 'root'
})
export class EquiposService {
  private http = inject(HttpClient);

  obtenerEquipos(): Observable<RespuestaEquipos> {
    return this.http.get<RespuestaEquipos>(
  `${API_URL}/equipos`,
  { cache: 'no-store' }
  );
  }
registrarEquipo(datos: {
  nombre: string;
  descripcion: string;
  categoria: string;
  codigo_inventario: string;
}): Observable<any> {
  return this.http.post(`${API_URL}/equipos`, datos);
}

}
