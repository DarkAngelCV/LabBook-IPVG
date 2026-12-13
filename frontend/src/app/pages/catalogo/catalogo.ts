import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { AuthService } from '../../core/services/auth.service';
import { EquiposService, Equipo } from '../../core/services/equipos.service';
import { SolicitudesService } from '../../core/services/solicitudes.service';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css'
})
export class Catalogo implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private equiposService = inject(EquiposService);
  private solicitudesService = inject(SolicitudesService);
  private cdr = inject(ChangeDetectorRef);

  usuario = this.auth.obtenerUsuario();
  equipos: Equipo[] = [];

  cargando = true;
  mensajeError = '';

  equipoSeleccionado: number | null = null;
  motivoSolicitud = '';
  fechaDevolucion = '';
  fechaMinima = this.obtenerFechaActual();

  mensajeSolicitud = '';
  errorSolicitud = '';
  enviandoSolicitud = false;

  ngOnInit(): void {
    this.cargarEquipos();
  }

  cargarEquipos(): void {
    this.cargando = true;
    this.mensajeError = '';

    this.equiposService.obtenerEquipos().subscribe({
      next: (respuesta) => {
        this.equipos = respuesta.equipos;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar equipos:', error);
        this.mensajeError =
          error.error?.mensaje || 'No se pudieron cargar los equipos.';
        this.cargando = false;
        this.cdr.detectChanges();
      }
    });
  }

  obtenerFechaActual(): string {
    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');

    return `${anio}-${mes}-${dia}`;
  }

  mostrarFormulario(equipoId: number): void {
  console.log('Botón presionado. Equipo:', equipoId);

  this.equipoSeleccionado = equipoId;
  this.motivoSolicitud = '';
  this.fechaDevolucion = '';
  this.mensajeSolicitud = '';
  this.errorSolicitud = '';

  this.cdr.detectChanges();

  console.log('Equipo seleccionado:', this.equipoSeleccionado);
}

  cancelarFormulario(): void {
    this.equipoSeleccionado = null;
    this.mensajeSolicitud = '';
    this.errorSolicitud = '';
  }

  solicitarEquipo(equipoId: number): void {
    this.mensajeSolicitud = '';
    this.errorSolicitud = '';

    if (!this.motivoSolicitud.trim() || this.motivoSolicitud.trim().length < 5) {
      this.errorSolicitud = 'El motivo debe tener al menos 5 caracteres.';
      return;
    }

    if (!this.fechaDevolucion) {
      this.errorSolicitud = 'Selecciona una fecha de devolución.';
      return;
    }

    if (this.fechaDevolucion < this.fechaMinima) {
      this.errorSolicitud = 'La fecha no puede ser anterior a hoy.';
      return;
    }

    this.enviandoSolicitud = true;

    this.solicitudesService.crearSolicitud({
      equipo_id: equipoId,
      motivo: this.motivoSolicitud.trim(),
      fecha_devolucion_estimada: this.fechaDevolucion
    }).subscribe({
      next: (respuesta) => {
        this.mensajeSolicitud = respuesta.mensaje;
        this.enviandoSolicitud = false;
        this.equipoSeleccionado = null;
        this.motivoSolicitud = '';
        this.fechaDevolucion = '';
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.errorSolicitud =
          error.error?.mensaje || 'No se pudo crear la solicitud.';
        this.enviandoSolicitud = false;
        this.cdr.detectChanges();
      }
    });
  }

  cerrarSesion(): void {
    this.auth.cerrarSesion();
    this.router.navigate(['/login']);
  }
}
