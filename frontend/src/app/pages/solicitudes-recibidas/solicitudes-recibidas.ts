import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';

import { AuthService } from '../../core/services/auth.service';
import {
  SolicitudesService,
  Solicitud
} from '../../core/services/solicitudes.service';

@Component({
  selector: 'app-solicitudes-recibidas',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './solicitudes-recibidas.html',
  styleUrl: './solicitudes-recibidas.css'
})
export class SolicitudesRecibidas implements OnInit {
  private authService = inject(AuthService);
  private solicitudesService = inject(SolicitudesService);
  private cdr = inject(ChangeDetectorRef);

  usuario = this.authService.obtenerUsuario();

  solicitudes: Solicitud[] = [];
  cargando = true;
  mensajeError = '';
  mensajeExito = '';
  procesando = false;

  ngOnInit(): void {
    this.cargarSolicitudes();
  }

  cargarSolicitudes(): void {
    this.cargando = true;

    this.solicitudesService.obtenerSolicitudesRecibidas().subscribe({
      next: (respuesta) => {
        this.solicitudes = respuesta.solicitudes;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.mensajeError =
          error.error?.mensaje || 'Error al cargar las solicitudes.';
        this.cargando = false;
        this.cdr.detectChanges();
      }
    });
  }

  aprobar(id: number): void {
    if (this.procesando) return;

    if (!window.confirm('¿Estás seguro de aprobar esta solicitud?')) {
      return;
    }

    this.procesando = true;
    this.mensajeError = '';
    this.mensajeExito = '';

    this.solicitudesService.aprobarSolicitud(id).subscribe({
      next: (respuesta) => {
        this.mensajeExito = respuesta.mensaje;
        this.procesando = false;
        this.cargarSolicitudes();
      },
      error: (error) => {
        this.mensajeError =
          error.error?.mensaje || 'Error al aprobar la solicitud.';
        this.procesando = false;
        this.cdr.detectChanges();
      }
    });
  }

  rechazar(id: number): void {
    if (this.procesando) return;

    if (!window.confirm('¿Estás seguro de rechazar esta solicitud?')) {
      return;
    }

    this.procesando = true;
    this.mensajeError = '';
    this.mensajeExito = '';

    this.solicitudesService.rechazarSolicitud(id).subscribe({
      next: (respuesta) => {
        this.mensajeExito = respuesta.mensaje;
        this.procesando = false;
        this.cargarSolicitudes();
      },
      error: (error) => {
        this.mensajeError =
          error.error?.mensaje || 'Error al rechazar la solicitud.';
        this.procesando = false;
        this.cdr.detectChanges();
      }
    });
  }

  cerrarSesion(): void {
  this.authService.cerrarSesion();
}
}
