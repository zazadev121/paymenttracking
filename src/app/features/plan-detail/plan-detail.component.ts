import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { PlanService } from '../../core/services/plan.service';
import { DateService } from '../../core/services/date.service';
import { Navbar } from '../../shared/components/navbar.component';
import { ProgressBar } from '../../shared/components/progress-bar.component';
import { Session, Payment, PaymentPlan } from '../../core/models/app.models';

@Component({
  selector: 'app-plan-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, Navbar, ProgressBar],
  template: `
    <app-navbar></app-navbar>

    <main style="max-width:960px;margin:0 auto;padding:2.5rem 1.5rem;" class="animate-in">

      @if (plan()) {
        <!-- Header -->
        <header style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;margin-bottom:2.5rem;">
          <div style="display:flex;align-items:center;gap:1rem;">
            <a routerLink="/" class="btn btn-ghost btn-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            </a>
            <div>
              <h1 style="font-size:clamp(1.5rem,3.5vw,2rem);font-weight:800;letter-spacing:-0.04em;">{{ plan()?.name }}</h1>
              <div style="display:flex;align-items:center;gap:0.5rem;color:var(--text-muted);font-size:0.8rem;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;margin-top:0.2rem;">
                <span>{{ plan()?.paymentAmount }} {{ plan()?.currency }}</span>
                <span style="width:3px;height:3px;border-radius:50%;background:currentColor;"></span>
                <span>Every {{ plan()?.sessionsUntilPayment }} sessions</span>
              </div>
            </div>
          </div>
          <a [routerLink]="['/plan', plan()?.id, 'edit']" class="btn btn-ghost btn-sm">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
            Edit Plan
          </a>
        </header>

        <div style="display:grid;grid-template-columns:280px 1fr;gap:1.5rem;align-items:start;" class="plan-grid">

          <!-- Sidebar: Status Card -->
          <div style="display:flex;flex-direction:column;gap:1rem;">
            <div class="card" style="padding:1.5rem;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.25rem;">
                <span style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--accent);">Cycle Progress</span>
                <span *ngIf="isDue()" class="badge badge-due">Payment Due!</span>
              </div>

              <app-progress-bar [value]="attendedCount()" [max]="plan()?.sessionsUntilPayment || 10"></app-progress-bar>

              <div style="margin-top:1.25rem;padding-top:1.25rem;border-top:1px solid var(--border);display:flex;flex-direction:column;gap:0.75rem;">
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.85rem;">
                  <span style="color:var(--text-secondary);font-weight:600;">Owed amount</span>
                  <span style="font-weight:800;font-family:'JetBrains Mono',monospace;" [style.color]="isDue() ? 'var(--amber)' : 'var(--text-primary)'">
                    {{ plan()?.paymentAmount }} {{ plan()?.currency }}
                  </span>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.85rem;">
                  <span style="color:var(--text-secondary);font-weight:600;">Cycle started</span>
                  <span style="font-weight:700;">{{ (lastPaymentDate() | date:'MMM d') || (plan()?.startDate | date:'MMM d') }}</span>
                </div>
              </div>

              <button
                (click)="showPaymentModal = true"
                [disabled]="!isDue()"
                class="btn btn-full"
                style="margin-top:1.25rem;"
                [ngClass]="isDue() ? 'btn-amber' : 'btn-ghost'">
                Mark Payment Made
              </button>
            </div>
          </div>

          <!-- Main Panel: Tabs -->
          <div>
            <div class="tabs" style="margin-bottom:1.25rem;">
              <button (click)="activeTab = 'sessions'" class="tab-btn" [class.active]="activeTab === 'sessions'">Session Log</button>
              <button (click)="activeTab = 'history'" class="tab-btn" [class.active]="activeTab === 'history'">Payment History</button>
            </div>

            <!-- Session Log -->
            <div *ngIf="activeTab === 'sessions'" style="display:flex;flex-direction:column;gap:0.5rem;">
              @for (session of sessions(); track session.scheduledDate) {
                <div class="session-row" [class.missed]="session.status === 'missed'">
                  <div style="display:flex;align-items:center;gap:0.85rem;">
                    <div style="width:36px;height:36px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:0.8rem;font-weight:800;flex-shrink:0;"
                      [style.background]="session.status === 'attended' ? 'var(--accent-dim)' : session.status === 'missed' ? 'var(--danger-dim)' : 'var(--bg-elevated)'"
                      [style.color]="session.status === 'attended' ? 'var(--accent)' : session.status === 'missed' ? 'var(--danger)' : 'var(--text-muted)'">
                      {{ session.scheduledDate | date:'d' }}
                    </div>
                    <div>
                      <div style="font-size:0.9rem;font-weight:700;letter-spacing:-0.02em;">{{ session.scheduledDate | date:'EEEE, MMM d' }}</div>
                      <div style="font-size:0.72rem;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);">{{ session.scheduledDate | date:'yyyy' }}</div>
                    </div>
                  </div>

                  <div style="display:flex;align-items:center;gap:0.5rem;">
                    <button
                      *ngIf="isActionable(session)"
                      (click)="setStatus(session, 'attended')"
                      class="action-btn check"
                      [class.active]="session.status === 'attended'"
                      title="Attended">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
                    </button>
                    <button
                      *ngIf="isActionable(session)"
                      (click)="setStatus(session, 'missed')"
                      class="action-btn cross"
                      [class.active]="session.status === 'missed'"
                      title="Missed">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                    </button>
                    <span *ngIf="session.status === 'upcoming'" class="badge badge-muted">Upcoming</span>
                    <span *ngIf="session.status === 'attended'" class="badge badge-success">Done</span>
                  </div>
                </div>
              } @empty {
                <div style="text-align:center;padding:3rem;color:var(--text-muted);border:1.5px dashed var(--border);border-radius:14px;">
                  <p style="font-weight:600;">No sessions generated yet.</p>
                </div>
              }
            </div>

            <!-- Payment History -->
            <div *ngIf="activeTab === 'history'" style="display:flex;flex-direction:column;gap:0.5rem;">
              @for (payment of filteredPayments(); track payment.id) {
                <div class="session-row">
                  <div style="display:flex;align-items:center;gap:0.85rem;">
                    <div style="width:40px;height:40px;border-radius:11px;background:var(--accent-dim);border:1px solid rgba(0,229,160,0.15);display:flex;align-items:center;justify-content:center;color:var(--accent);flex-shrink:0;">
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                    </div>
                    <div>
                      <div style="font-size:0.95rem;font-weight:800;font-family:'JetBrains Mono',monospace;">{{ payment.amount }} {{ payment.currency }}</div>
                      <div style="font-size:0.75rem;color:var(--text-muted);font-weight:600;">Paid on {{ payment.paidAt | date:'MMM d, yyyy' }}</div>
                    </div>
                  </div>
                  <span class="badge badge-muted">{{ payment.sessionsCovered }} sessions</span>
                </div>
              } @empty {
                <div style="text-align:center;padding:3rem;color:var(--text-muted);border:1.5px dashed var(--border);border-radius:14px;">
                  <p style="font-weight:600;">No payment history yet.</p>
                </div>
              }
            </div>
          </div>
        </div>

      } @else {
        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:60vh;gap:1rem;text-align:center;">
          <h2 style="font-size:1.5rem;font-weight:800;color:var(--text-secondary);">Plan Not Found</h2>
          <a routerLink="/" class="btn btn-primary">← Back to Dashboard</a>
        </div>
      }
    </main>

    <!-- Payment Modal -->
    <div *ngIf="showPaymentModal" class="modal-overlay">
      <div class="modal-backdrop" (click)="showPaymentModal = false"></div>
      <div class="modal-content" style="text-align:center;">
        <div style="width:60px;height:60px;border-radius:16px;background:var(--amber-dim);border:1px solid rgba(245,158,11,0.25);display:flex;align-items:center;justify-content:center;color:var(--amber);margin:0 auto 1.5rem;">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
        </div>
        <h2 style="font-size:1.5rem;font-weight:800;letter-spacing:-0.04em;margin-bottom:0.5rem;">Mark Payment Made?</h2>
        <p style="color:var(--text-secondary);font-size:0.9rem;line-height:1.6;margin-bottom:2rem;">
          This will record <strong style="color:var(--text-primary)">{{ plan()?.paymentAmount }} {{ plan()?.currency }}</strong> as paid and reset your session counter.
        </p>
        <div style="display:flex;gap:0.75rem;">
          <button (click)="showPaymentModal = false" class="btn btn-ghost" style="flex:1;">Cancel</button>
          <button (click)="confirmPayment()" class="btn btn-amber" style="flex:2;">✓ Confirm Payment</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @media (max-width: 680px) {
      .plan-grid { grid-template-columns: 1fr !important; }
    }
  `]
})
export class PlanDetailComponent implements OnInit {
  planService = inject(PlanService);
  route = inject(ActivatedRoute);
  router = inject(Router);

  activeTab: 'sessions' | 'history' = 'sessions';
  showPaymentModal = false;

  planId = computed(() => this.route.snapshot.paramMap.get('id') || '');
  plan = computed(() => this.planService.plans().find(p => p.id === this.planId()));
  sessions = computed(() => this.planService.getSessionsForPlan(this.planId()).reverse());
  attendedCount = computed(() => this.planService.getAttendedCountSinceLastPayment(this.planId()));

  isDue = computed(() => {
    const p = this.plan();
    return p ? this.attendedCount() >= p.sessionsUntilPayment : false;
  });

  lastPaymentDate = computed(() => {
    const pay = this.filteredPayments();
    return pay.length > 0 ? pay[0].paidAt : null;
  });

  filteredPayments = computed(() =>
    this.planService.payments()
      .filter(p => p.planId === this.planId())
      .sort((a, b) => b.paidAt.localeCompare(a.paidAt))
  );

  ngOnInit() {}

  isActionable(session: Session): boolean {
    return new Date(session.scheduledDate) <= new Date();
  }

  setStatus(session: Session, status: 'attended' | 'missed') {
    const newStatus = session.status === status ? 'upcoming' : status;
    this.planService.markSessionStatus(this.planId(), session.scheduledDate, newStatus);
  }

  confirmPayment() {
    const p = this.plan();
    if (p) {
      this.planService.recordPayment(p.id, p.paymentAmount, p.currency, p.sessionsUntilPayment);
      this.showPaymentModal = false;
      this.activeTab = 'history';
    }
  }
}
