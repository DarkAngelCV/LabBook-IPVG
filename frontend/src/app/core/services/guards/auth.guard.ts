import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.estaAutenticado()) {
    return true;
  }

  return router.createUrlTree(['/login']);
};

export const rolGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const roles = route.data?.['roles'] as string[] | undefined;

  if (auth.estaAutenticado() && roles && auth.tieneRol(...roles)) {
    return true;
  }

  return router.createUrlTree(
    auth.estaAutenticado() ? ['/catalogo'] : ['/login']
  );
};
