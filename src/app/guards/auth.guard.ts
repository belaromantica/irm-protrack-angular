import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Vérifier si l'utilisateur est authentifié
  const isAuth = authService.isAuthenticated();

  if (isAuth) {
    return true;
  }

  // Rediriger vers la page d'accueil si non authentifié
  router.navigate(['/']);
  return false;
};
