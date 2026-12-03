import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ApiService } from './api.service';

export const userGuard: CanActivateFn = () => {
  const api = inject(ApiService);
  return api.isAuthenticated() || inject(Router).createUrlTree(['/login']);
};

export const adminGuard: CanActivateFn = () => {
  const api = inject(ApiService);
  if (api.isAdmin()) return true;

  return inject(Router).createUrlTree([api.isAuthenticated() ? '/profile' : '/login']);
};