import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UserService } from '../../core/services/user.service';
import { PlanService } from '../../core/services/plan.service';
import { Navbar } from '../../shared/components/navbar.component';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, Navbar, RouterLink],
  template: `
    <app-navbar></app-navbar>

    <main style="max-width:720px;margin:0 auto;padding:2.5rem 1.5rem;" class="animate-in">

      <!-- Header -->
      <header style="margin-bottom:2.5rem;">
        <h1 style="font-size:clamp(1.8rem,4vw,2.4rem);font-weight:800;letter-spacing:-0.04em;margin-bottom:0.3rem;">Settings</h1>
        <p style="color:var(--text-secondary);">Manage your profile and payment plans.</p>
      </header>

      <!-- Profile Section -->
      <section style="margin-bottom:2rem;">
        <h2 style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:var(--accent);margin-bottom:0.85rem;">Your Profile</h2>
        <div class="card" style="padding:1.75rem;">
          <div style="display:flex;flex-wrap:wrap;align-items:flex-end;gap:1rem;">
            <div style="flex:1;min-width:200px;">
              <label class="input-label">Display Name</label>
              <input type="text" [(ngModel)]="editName" class="input" placeholder="Your name">
            </div>
            <button (click)="saveProfile()" class="btn btn-primary" [disabled]="!editName.trim()">
              Update Profile
            </button>
          </div>
        </div>
      </section>

      <!-- Plans Section -->
      <section style="margin-bottom:2rem;">
        <h2 style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:var(--accent);margin-bottom:0.85rem;">
          Active Plans ({{ plans().length }})
        </h2>

        <div style="display:flex;flex-direction:column;gap:0.6rem;">
          @for (plan of plans(); track plan.id) {
            <div class="card" style="padding:1rem 1.25rem;display:flex;align-items:center;justify-content:space-between;gap:1rem;">
              <div style="display:flex;align-items:center;gap:0.85rem;">
                <div style="width:42px;height:42px;border-radius:12px;background:var(--accent-dim);border:1px solid rgba(0,229,160,0.15);display:flex;align-items:center;justify-content:center;color:var(--accent);flex-shrink:0;" [innerHTML]="getIcon(plan)">
                </div>
                <div>
                  <div style="font-size:0.95rem;font-weight:700;letter-spacing:-0.02em;">{{ plan.name }}</div>
                  <div style="font-size:0.75rem;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;">{{ plan.paymentAmount }} {{ plan.currency }} / cycle</div>
                </div>
              </div>
              <div style="display:flex;gap:0.5rem;align-items:center;flex-shrink:0;">
                <a [routerLink]="['/plan', plan.id, 'edit']" class="btn btn-ghost btn-sm btn-icon" title="Edit">
                  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                </a>
                <button (click)="deletePlan(plan)" class="btn btn-icon btn-danger-ghost" title="Delete">
                  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                </button>
              </div>
            </div>
          } @empty {
            <div style="text-align:center;padding:3rem 1rem;color:var(--text-muted);">
              <p>No plans found. <a routerLink="/plan/new" style="color:var(--accent);text-decoration:none;font-weight:600;">Create your first plan →</a></p>
            </div>
          }
        </div>
      </section>

      <!-- Danger Zone -->
      <section>
        <h2 style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:var(--danger);margin-bottom:0.85rem;">Danger Zone</h2>
        <div class="card" style="padding:1.5rem;border-color:rgba(239,68,68,0.15);background:rgba(239,68,68,0.03);">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1.25rem;">
            <div>
              <h3 style="font-size:1rem;font-weight:700;color:var(--danger);margin-bottom:0.25rem;">Reset Everything</h3>
              <p style="color:var(--text-secondary);font-size:0.85rem;">Permanently delete all plans, sessions, and payment history.</p>
            </div>
            <button (click)="nuke()" class="btn btn-danger-ghost">Delete All Data</button>
          </div>
        </div>
      </section>

      <!-- Footer -->
      <footer style="margin-top:4rem;padding-top:2rem;border-top:1px solid var(--border);text-align:center;font-size:0.75rem;color:var(--text-muted);">
        PayTrack 2024 &bull; Built with Angular
      </footer>
    </main>
  `
})
export class SettingsComponent {
  userService = inject(UserService);
  planService = inject(PlanService);
  router = inject(Router);

  editName = this.userService.currentUser()?.name || '';
  plans = this.planService.plans;

  saveProfile() {
    if (this.editName.trim()) {
      this.userService.updateProfile(this.editName);
    }
  }

  deletePlan(plan: any) {
    if (confirm(`Delete "${plan.name}"? All history will be erased.`)) {
      this.planService.deletePlan(plan.id);
    }
  }

  nuke() {
    if (confirm('WARNING: This will erase ALL your data and profile. Are you sure?')) {
      if (confirm('There is no undo. Proceed?')) {
        this.planService.clearAllData();
        this.router.navigate(['/welcome']);
      }
    }
  }

  getIcon(plan: any): string {
    const n = plan.name.toLowerCase();
    if (n.includes('math') || n.includes('tutor')) return `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="12" y2="14"/><line x1="8" y1="18" x2="10" y2="18"/></svg>`;
    if (n.includes('football') || n.includes('soccer') || n.includes('training') || n.includes('coach')) return `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`;
    if (n.includes('music') || n.includes('piano') || n.includes('guitar') || n.includes('drum')) return `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`;
    if (n.includes('swim')) return `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h20M2 17c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2"/><circle cx="12" cy="7" r="2"/><path d="M12 9v3"/></svg>`;
    if (n.includes('art') || n.includes('paint') || n.includes('draw')) return `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`;
    if (n.includes('dance') || n.includes('ballet')) return `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 17a4 4 0 0 1 4-4 4 4 0 0 1 4 4"/><circle cx="12" cy="7" r="3"/><path d="M12 10v3"/></svg>`;
    if (n.includes('english') || n.includes('lang') || n.includes('speak')) return `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;
    if (n.includes('code') || n.includes('program') || n.includes('dev')) return `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`;
    // default
    return `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`;
  }
}
