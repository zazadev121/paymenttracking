import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { UserService } from '../../core/services/user.service';
import { PlanService } from '../../core/services/plan.service';
import { DateService } from '../../core/services/date.service';
import { ProgressBar } from '../../shared/components/progress-bar.component';
import { Navbar } from '../../shared/components/navbar.component';
import { PaymentPlan } from '../../core/models/app.models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, Navbar, ProgressBar],
  template: `
    <app-navbar></app-navbar>

    <main style="max-width:1100px;margin:0 auto;padding:2.5rem 1.5rem;" class="animate-in">

      <!-- Header -->
      <header style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:1.5rem;margin-bottom:3rem;">
        <div>
          <h1 style="font-size:clamp(2rem,5vw,3rem);font-weight:800;margin-bottom:0.3rem;">
            Hey, <span style="color:var(--accent)">{{ firstName() }}</span>
          </h1>
          <p style="color:var(--text-secondary);font-size:0.95rem;">
            {{ plans().length > 0 ? plans().length + ' active plan' + (plans().length > 1 ? 's' : '') + ' tracking' : 'No plans yet — create your first one!' }}
          </p>
        </div>

        <!-- Summary stats (only when plans exist) -->
        <div *ngIf="plans().length > 0" style="display:flex;gap:0.75rem;flex-wrap:wrap;">
          <div class="stat-card stagger-1">
            <span style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.07em;color:var(--text-muted);">Total Plans</span>
            <span style="font-size:1.6rem;font-weight:800;font-family:'Syne',sans-serif;letter-spacing:-0.04em;">{{ plans().length }}</span>
          </div>
          <div class="stat-card stagger-2" *ngIf="totalDue() > 0">
            <span style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.07em;color:var(--amber);">Total Due</span>
            <span style="font-size:1.6rem;font-weight:800;font-family:'JetBrains Mono',monospace;color:var(--amber);">{{ totalDue() }} {{ currency() }}</span>
          </div>
        </div>
      </header>

      <!-- Plans Grid -->
      <section *ngIf="plans().length > 0" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:1.25rem;">
        @for (plan of plans(); track plan.id; let i = $index) {
          <a [routerLink]="['/plan', plan.id]" class="card card-hover card-interactive" style="text-decoration:none;display:flex;flex-direction:column;justify-content:space-between;min-height:200px;padding:1.5rem;" [class]="'stagger-' + Math.min(i+1,5)">

            <div>
              <!-- Top row -->
              <div style="display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:1.25rem;">
                <div style="display:flex;align-items:center;gap:0.75rem;">
                  <div style="width:46px;height:46px;border-radius:13px;background:var(--accent-dim);border:1px solid rgba(0,229,160,0.15);display:flex;align-items:center;justify-content:center;color:var(--accent);flex-shrink:0;" [innerHTML]="getIcon(plan)">
                  </div>
                  <div>
                    <h3 style="font-size:1.05rem;font-weight:700;letter-spacing:-0.03em;color:var(--text-primary);transition:color 0.2s;">{{ plan.name }}</h3>
                    <p style="font-size:0.75rem;font-weight:600;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;">{{ plan.paymentAmount }} {{ plan.currency }} / {{ plan.sessionsUntilPayment }} sessions</p>
                  </div>
                </div>
                <span *ngIf="isDue(plan)" class="badge badge-due">Due!</span>
              </div>

              <app-progress-bar [value]="getAttended(plan)" [max]="plan.sessionsUntilPayment"></app-progress-bar>
            </div>

            <!-- Bottom row -->
            <div style="margin-top:1.25rem;padding-top:1rem;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;">
              <div>
                <div style="font-size:0.7rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);margin-bottom:0.15rem;">Next Session</div>
                <div style="font-size:0.88rem;font-weight:700;">{{ getNextDate(plan) }}</div>
              </div>
              <div style="padding:0.35rem 0.85rem;border-radius:100px;background:var(--accent-dim);color:var(--accent);font-size:0.78rem;font-weight:700;border:1px solid rgba(0,229,160,0.15);">
                {{ getCountdown(plan) }}
              </div>
            </div>
          </a>
        }
      </section>

      <!-- Empty State -->
      <section *ngIf="plans().length === 0" class="empty-state animate-in">
        <div class="empty-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        </div>
        <h2 style="font-size:1.8rem;font-weight:800;margin-bottom:0.75rem;letter-spacing:-0.04em;">No Payment Plans Yet</h2>
        <p style="color:var(--text-secondary);max-width:380px;line-height:1.65;margin-bottom:2.5rem;">
          Create your first plan to start tracking session attendance and receive payment reminders automatically.
        </p>
        <a routerLink="/plan/new" class="btn btn-primary btn-lg">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          Create First Plan
        </a>
      </section>
    </main>
  `
})
export class DashboardComponent {
  userService = inject(UserService);
  planService = inject(PlanService);
  dateService = inject(DateService);
  Math = Math;

  plans = this.planService.plans;
  firstName = computed(() => this.userService.currentUser()?.name.split(' ')[0] || 'Friend');

  totalDue = computed(() =>
    this.plans().reduce((sum, plan) => this.isDue(plan) ? sum + plan.paymentAmount : sum, 0)
  );

  currency = computed(() => this.plans().length > 0 ? this.plans()[0].currency : 'GEL');

  isDue(plan: PaymentPlan): boolean {
    return this.getAttended(plan) >= plan.sessionsUntilPayment;
  }

  getAttended(plan: PaymentPlan): number {
    return this.planService.getAttendedCountSinceLastPayment(plan.id);
  }

  getNextDate(plan: PaymentPlan): string {
    const sessions = this.planService.getSessionsForPlan(plan.id);
    const next = sessions.find(s => new Date(s.scheduledDate) >= new Date());
    if (!next) return 'None scheduled';
    return new Date(next.scheduledDate).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  }

  getCountdown(plan: PaymentPlan): string {
    const sessions = this.planService.getSessionsForPlan(plan.id);
    const next = sessions.find(s => new Date(s.scheduledDate) >= new Date());
    if (!next) return '—';
    const days = this.dateService.getDaysUntil(new Date(next.scheduledDate));
    if (days === 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    return `In ${days}d`;
  }

  getIcon(plan: PaymentPlan): string {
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
