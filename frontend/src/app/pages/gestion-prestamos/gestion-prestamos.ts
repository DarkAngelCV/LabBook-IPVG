import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';

import { AuthService } from '../../core/services/auth.service';
import {
  PrestamosService,
  Prestamo
} from '../../core/services/prestamos.service';

@Component({
  selector: 'app-gestion-prestamos',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './gestion-prestamos.html',
  styleUrl: './gestion-prestamos.css'
})
export class GestionPrestamos implements OnInit {

  private authService = inject(AuthService);
  private prestamosService = inject(PrestamosService);
  private cdr = inject(ChangeDetectorRef);

  usuario = this.authService.obtenerUsuario();

  prestamos: Prestamo[] = [];

  cargando = true;
  procesando = false;

  mensajeError = '';
  mensajeExito = '';

  ngOnInit(): void {
    this.cargarPrestamos();
  }

  cargarPrestamos(): void {
    this.cargando = true;

    this.prestamosService.obtenerPrestamosGestion().subscribe({
      next: (respuesta) => {
        this.prestamos = respuesta.prestamos;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.mensajeError =
          error.error?.mensaje || 'Error al cargar los préstamos.';
        this.cargando = false;
        this.cdr.detectChanges();
      }
    });
  }

  confirmarRetiro(id: number): void {
    if (this.procesando) return;

    if (!window.confirm('¿Confirmas que el estudiante retiró el equipo?')) {
      return;
    }

    this.procesando = true;
    this.mensajeError = '';
    this.mensajeExito = '';

    this.prestamosService.confirmarRetiro(id).subscribe({
      next: (respuesta) => {
        this.mensajeExito = respuesta.mensaje;
        this.procesando = false;
        this.cargarPrestamos();
      },
      error: (error) => {
        this.mensajeError =
          error.error?.mensaje || 'Error al confirmar el retiro.';
        this.procesando = false;
        this.cdr.detectChanges();
      }
    });
  }

  registrarDevolucion(id: number): void {
    if (this.procesando) return;

    if (!window.confirm('¿Confirmas que el equipo fue devuelto?')) {
      return;
    }

    this.procesando = true;
    this.mensajeError = '';
    this.mensajeExito = '';

    this.prestamosService.registrarDevolucion(id).subscribe({
      next: (respuesta) => {
        this.mensajeExito = respuesta.mensaje;
        this.procesando = false;
        this.cargarPrestamos();
      },
      error: (error) => {
        this.mensajeError =
          error.error?.mensaje || 'Error al registrar la devolución.';
        this.procesando = false;
        this.cdr.detectChanges();
      }
    });
  }

  cerrarSesion(): void {
    this.authService.cerrarSesion();
  }
}
