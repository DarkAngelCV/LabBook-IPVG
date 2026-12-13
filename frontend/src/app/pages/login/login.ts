import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);

  correo = '';
  password = '';
  mensajeError = '';
  cargando = false;

  iniciarSesion(): void {
    this.mensajeError = '';

    if (!this.correo.trim() || !this.password) {
      this.mensajeError = 'Completa el correo y la contraseña.';
      return;
    }

    this.cargando = true;

    this.auth.login({
      correo: this.correo.trim(),
      password: this.password
    }).subscribe({
      next: () => {
        this.cargando = false;
        this.router.navigate(['/catalogo']);
      },
      error: (error) => {
        this.cargando = false;
        this.mensajeError =
          error.error?.mensaje || 'No fue posible iniciar sesión.';
      }
    });
  }
}
