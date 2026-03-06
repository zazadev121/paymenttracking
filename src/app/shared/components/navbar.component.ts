import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <header class="navbar">
      <a routerLink="/" class="navbar-logo">
        <div class="navbar-logo-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20"/><path d="m17 17-5 5-5-5"/><path d="m7 7 5-5 5 5"/></svg>
        </div>
        <span class="navbar-brand">PayTrack</span>
      </a>

      <nav class="navbar-nav">
        <a routerLink="/" [routerLinkActiveOptions]="{exact: true}" routerLinkActive="active" class="nav-link">Dashboard</a>
        <a routerLink="/settings" routerLinkActive="active" class="nav-link">Settings</a>
      </nav>

      <div class="navbar-actions">
        <a routerLink="/plan/new" class="btn btn-primary btn-sm">
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          New Plan
        </a>
        <div class="avatar">{{ (userService.currentUser()?.name || 'U').charAt(0).toUpperCase() }}</div>
      </div>
    </header>
  `
})
export class Navbar {
  userService = inject(UserService);
}
