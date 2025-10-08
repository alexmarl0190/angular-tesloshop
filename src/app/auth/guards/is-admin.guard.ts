import { inject } from '@angular/core';
import type { CanMatchFn } from '@angular/router';
import { AuthService } from '@auth/services/auth.service';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

export const isAdminGuard: CanMatchFn = async (route, segments) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  await firstValueFrom(authService.checkStatus());

  return authService.isAdmin();
};
