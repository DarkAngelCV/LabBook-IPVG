import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './registro.html',
  styleUrl: './registro.css'
})
export class Registro {
  private auth = inject(AuthService);
  private router = inject(Router);

  nombre = '';
  correo = '';
  password = '';
  confirmarPassword = '';
  mensajeError = '';
  mensajeExito = '';
  cargando = false;

  registrar(): void {
    this.mensajeError = '';
    this.mensajeExito = '';

    if (!this.nombre.trim() || !this.correo.trim() || !this.password) {
      this.mensajeError = 'Completa todos los campos.';
      return;
    }

    if (this.password.length < 8) {
      this.mensajeError = 'La contraseña debe tener al menos 8 caracteres.';
      return;
    }

    if (this.password !== this.confirmarPassword) {
      this.mensajeError = 'Las contraseñas no coinciden.';
      return;
    }

    this.cargando = true;

    this.auth.registro({
      nombre: this.nombre.trim(),
      correo: this.correo.trim(),
      password: this.password
    }).subscribe({
      next: () => {
        this.cargando = false;
        this.mensajeExito = 'Cuenta creada correctamente. Ahora puedes iniciar sesión.';

        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1200);
      },
      error: (error) => {
        this.cargando = false;
        this.mensajeError =
          error.error?.mensaje || 'No fue posible crear la cuenta.';
      }
    });
  }
}
