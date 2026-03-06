import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from '../services/user.service';

export const authGuard = () => {
  const router = inject(Router);
  const userService = inject(UserService);

  if (userService.isRegistered()) {
    return true;
  }

  return router.parseUrl('/welcome');
};
