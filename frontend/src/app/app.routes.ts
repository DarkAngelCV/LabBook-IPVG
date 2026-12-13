import { Routes } from '@angular/router';
import { authGuard, rolGuard } from './core/services/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login').then(m => m.Login)
  },
  {
    path: 'registro',
    loadComponent: () =>
      import('./pages/registro/registro').then(m => m.Registro)
  },
  {
    path: 'catalogo',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/catalogo/catalogo').then(m => m.Catalogo)
  },
  {
  path: 'mis-solicitudes',
  canActivate: [authGuard, rolGuard],
  data: { roles: ['SOLICITANTE'] },
  loadComponent: () =>
    import('./pages/mis-solicitudes/mis-solicitudes')
      .then(m => m.MisSolicitudes)
  },
  {
    path: 'registro-equipo',
    canActivate: [authGuard, rolGuard],
    data: { roles: ['ENCARGADO', 'ADMINISTRADOR'] },
    loadComponent: () =>
      import('./pages/registro-equipo/registro-equipo')
        .then(m => m.RegistroEquipo)
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
  path: 'solicitudes-recibidas',
  canActivate: [authGuard, rolGuard],
  data: { roles: ['ENCARGADO', 'ADMINISTRADOR'] },
  loadComponent: () =>
    import('./pages/solicitudes-recibidas/solicitudes-recibidas')
      .then(m => m.SolicitudesRecibidas)
},
{
  path: 'gestion-prestamos',
  canActivate: [authGuard, rolGuard],
  data: { roles: ['ENCARGADO', 'ADMINISTRADOR'] },
  loadComponent: () =>
    import('./pages/gestion-prestamos/gestion-prestamos')
      .then(m => m.GestionPrestamos)
},
  {
    path: '**',
    redirectTo: 'login'
  }
];
