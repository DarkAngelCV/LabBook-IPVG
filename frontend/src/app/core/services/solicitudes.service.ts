import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

const API_URL = 'http://localhost:3000/api';

export interface Solicitud {
  id: number;
  equipo_id: number;
  solicitante_id: number;
  estado: 'PENDIENTE' | 'APROBADA' | 'RECHAZADA' | 'CANCELADA';
  motivo: string;
  fecha_solicitud: string;
  fecha_devolucion_estimada: string;
  equipo: string;
  codigo_inventario: string;
  encargado: string;
  solicitante?: string;
  correo_solicitante?: string;
}

@Injectable({
  providedIn: 'root'
})
export class SolicitudesService {
  private http = inject(HttpClient);

  crearSolicitud(datos: {
    equipo_id: number;
    motivo: string;
    fecha_devolucion_estimada: string;
  }): Observable<any> {
    return this.http.post(`${API_URL}/solicitudes`, datos);
  }

  obtenerMisSolicitudes(): Observable<{ solicitudes: Solicitud[] }> {
    return this.http.get<{ solicitudes: Solicitud[] }>(
      `${API_URL}/solicitudes/mis-solicitudes`
    );
  }

  obtenerSolicitudesRecibidas(): Observable<{ solicitudes: Solicitud[] }> {
    return this.http.get<{ solicitudes: Solicitud[] }>(
      `${API_URL}/solicitudes/recibidas`
    );
  }

  aprobarSolicitud(id: number): Observable<any> {
    return this.http.patch(`${API_URL}/solicitudes/${id}/aprobar`, {});
  }

  rechazarSolicitud(id: number): Observable<any> {
    return this.http.patch(`${API_URL}/solicitudes/${id}/rechazar`, {});
  }

  cancelarSolicitud(id: number): Observable<any> {
    return this.http.patch(`${API_URL}/solicitudes/${id}/cancelar`, {});
  }
}
