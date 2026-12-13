import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EquiposService } from '../../core/services/equipos.service';

@Component({
  selector: 'app-registro-equipo',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './registro-equipo.html',
  styleUrl: './registro-equipo.css'
})
export class RegistroEquipo {
  private equiposService = inject(EquiposService);
  private router = inject(Router);

  nombre = '';
  descripcion = '';
  categoria = '';
  codigo_inventario = '';

  mensajeError = '';
  mensajeExito = '';
  cargando = false;

  registrar(): void {
    this.mensajeError = '';
    this.mensajeExito = '';

    if (
      !this.nombre.trim() ||
      !this.categoria.trim() ||
      !this.codigo_inventario.trim()
    ) {
      this.mensajeError = 'Completa todos los campos obligatorios.';
      return;
    }

    this.cargando = true;

    this.equiposService.registrarEquipo({
      nombre: this.nombre.trim(),
      descripcion: this.descripcion.trim(),
      categoria: this.categoria.trim(),
      codigo_inventario: this.codigo_inventario.trim()
    }).subscribe({
      next: (respuesta) => {
        this.mensajeExito = respuesta.mensaje;
        this.cargando = false;

        setTimeout(() => {
          this.router.navigate(['/catalogo']);
        }, 1000);
      },
      error: (error) => {
        this.mensajeError =
          error.error?.mensaje || 'No se pudo registrar el equipo.';
        this.cargando = false;
      }
    });
  }
}
