import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../../core/services/user.service';
import { PlanService } from '../../core/services/plan.service';

@Component({
  selector: 'app-onboarding',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:1.5rem;" class="animate-in">
      <div class="card" style="max-width:420px;width:100%;padding:2.5rem;text-align:center;border-color:rgba(255,255,255,0.09);">

        <!-- Logo -->
        <div style="display:flex;align-items:center;justify-content:center;gap:0.65rem;margin-bottom:2rem;">
          <div style="width:52px;height:52px;border-radius:14px;background:linear-gradient(135deg,#00e5a0,#00b37a);display:flex;align-items:center;justify-content:center;color:#080b10;flex-shrink:0;box-shadow:0 8px 24px rgba(0,229,160,0.35);">
            <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20"/><path d="m17 17-5 5-5-5"/><path d="m7 7 5-5 5 5"/></svg>
          </div>
        </div>

        <h1 style="font-size:2.2rem;font-weight:800;letter-spacing:-0.04em;margin-bottom:0.5rem;">PayTrack</h1>
        <p style="color:var(--text-secondary);font-size:0.9rem;line-height:1.65;margin-bottom:2.5rem;">
          Your personal lesson tracker and smart payment reminder. Fully private&nbsp;&amp;&nbsp;stored locally.
        </p>

        <!-- Input -->
        <div style="text-align:left;margin-bottom:1rem;">
          <label class="input-label">What's your name?</label>
          <input
            type="text"
            [(ngModel)]="name"
            class="input"
            placeholder="e.g. Zaza"
            (keyup.enter)="start()">
        </div>

        <button
          (click)="start()"
          class="btn btn-primary btn-full btn-lg"
          style="margin-bottom:1rem;"
          [disabled]="!name.trim()">
          Get Started
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
        </button>

        <div class="divider" style="margin:1.25rem 0;">Or</div>

        <button
          (click)="demo()"
          class="btn btn-ghost btn-full"
          style="color:var(--accent);border-color:rgba(0,229,160,0.2);">
          Explore with Demo Data
        </button>

        <p style="margin-top:2rem;font-size:0.75rem;color:var(--text-muted);display:flex;align-items:center;justify-content:center;gap:0.4rem;">
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          Data stored locally in your browser. Never leaves your device.
        </p>
      </div>
    </div>
  `
})
export class OnboardingComponent {
  userService = inject(UserService);
  planService = inject(PlanService);
  router = inject(Router);

  name = '';

  start() {
    if (this.name.trim()) {
      this.userService.saveUser(this.name);
      this.router.navigate(['/']);
    }
  }

  demo() {
    this.planService.seedDemo('Zaza (Demo)');
    this.router.navigate(['/']);
  }
}
