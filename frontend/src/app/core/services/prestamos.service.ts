import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

const API_URL = 'http://localhost:3000/api';

export interface Prestamo {
  id: number;
  equipo_id: number;
  solicitante_id: number;
  estado: 'PENDIENTE_RETIRO' | 'EN_CURSO' | 'DEVUELTO';
  fecha_retiro: string | null;
  fecha_devolucion_real: string | null;
  equipo: string;
  codigo_inventario: string;
  solicitante: string;
}

@Injectable({
  providedIn: 'root'
})
export class PrestamosService {

  private http = inject(HttpClient);

  obtenerPrestamosGestion(): Observable<{ prestamos: Prestamo[] }> {
    return this.http.get<{ prestamos: Prestamo[] }>(
      `${API_URL}/prestamos/gestion`
    );
  }

  confirmarRetiro(id: number): Observable<any> {
    return this.http.patch(
      `${API_URL}/prestamos/${id}/retirar`,
      {}
    );
  }

  registrarDevolucion(id: number): Observable<any> {
    return this.http.patch(
      `${API_URL}/prestamos/${id}/devolver`,
      {}
    );
  }
}
