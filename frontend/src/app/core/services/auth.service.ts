import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';

const API_URL = 'http://localhost:3000/api';

export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol: 'SOLICITANTE' | 'ENCARGADO' | 'ADMINISTRADOR';
  estado?: string;
}

interface RespuestaLogin {
  mensaje: string;
  token: string;
  usuario: Usuario;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private http = inject(HttpClient);
  private router = inject(Router);

  login(datos: { correo: string; password: string }): Observable<RespuestaLogin> {
    return this.http.post<RespuestaLogin>(
      `${API_URL}/usuarios/login`,
      datos
    ).pipe(
      tap(respuesta => {
        localStorage.setItem('labbook_token', respuesta.token);
        localStorage.setItem(
          'labbook_usuario',
          JSON.stringify(respuesta.usuario)
        );
      })
    );
  }

  registro(datos: {
    nombre: string;
    correo: string;
    password: string;
  }): Observable<any> {
    return this.http.post(`${API_URL}/usuarios/registro`, datos);
  }

  obtenerToken(): string | null {
    return localStorage.getItem('labbook_token');
  }

  obtenerUsuario(): Usuario | null {
    const usuario = localStorage.getItem('labbook_usuario');

    return usuario
      ? JSON.parse(usuario) as Usuario
      : null;
  }

  estaAutenticado(): boolean {
    return !!this.obtenerToken();
  }

  tieneRol(...roles: string[]): boolean {
    const usuario = this.obtenerUsuario();

    return !!usuario && roles.includes(usuario.rol);
  }

  cerrarSesion(): void {
    localStorage.removeItem('labbook_token');
    localStorage.removeItem('labbook_usuario');

    this.router.navigate(['/login']);
  }
}
