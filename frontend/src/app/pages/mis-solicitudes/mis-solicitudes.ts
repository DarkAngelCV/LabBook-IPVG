import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import {
  SolicitudesService,
  Solicitud
} from '../../core/services/solicitudes.service';


@Component({
  selector: 'app-mis-solicitudes',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './mis-solicitudes.html',
  styleUrl: './mis-solicitudes.css'
})
export class MisSolicitudes implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private solicitudesService = inject(SolicitudesService);
  private cdr = inject(ChangeDetectorRef);

  usuario = this.auth.obtenerUsuario();

  solicitudes: Solicitud[] = [];
  cargando = true;
  mensajeError = '';
  mensajeExito = '';
  solicitudCancelando: number | null = null;

  ngOnInit(): void {
    this.cargarSolicitudes();
  }

  cargarSolicitudes(): void {
    this.cargando = true;
    this.mensajeError = '';

    this.solicitudesService.obtenerMisSolicitudes().subscribe({
      next: (respuesta) => {
        this.solicitudes = respuesta.solicitudes;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar solicitudes:', error);
        this.mensajeError =
          error.error?.mensaje || 'No se pudieron cargar las solicitudes.';
        this.cargando = false;
        this.cdr.detectChanges();
      }
    });
  }

  cancelarSolicitud(id: number): void {
    const confirmar = window.confirm(
      '¿Estás seguro de que deseas cancelar esta solicitud?'
    );

    if (!confirmar) {
      return;
    }

    this.solicitudCancelando = id;
    this.mensajeError = '';
    this.mensajeExito = '';

    this.solicitudesService.cancelarSolicitud(id).subscribe({
      next: (respuesta) => {
        this.mensajeExito = respuesta.mensaje;
        this.solicitudCancelando = null;
        this.cargarSolicitudes();
      },
      error: (error) => {
        this.mensajeError =
          error.error?.mensaje || 'No se pudo cancelar la solicitud.';
        this.solicitudCancelando = null;
        this.cdr.detectChanges();
      }
    });
  }

  cerrarSesion(): void {
    this.auth.cerrarSesion();
    this.router.navigate(['/login']);
  }
}
