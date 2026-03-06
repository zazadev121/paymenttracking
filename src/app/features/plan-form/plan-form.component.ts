import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { PlanService } from '../../core/services/plan.service';
import { DateService } from '../../core/services/date.service';
import { Navbar } from '../../shared/components/navbar.component';
import { DaySelector } from '../../shared/components/day-selector.component';
import { DayOfWeek } from '../../core/models/app.models';

@Component({
  selector: 'app-plan-form',
  standalone: true,
  imports: [CommonModule, FormsModule, Navbar, DaySelector, RouterLink],
  template: `
    <app-navbar></app-navbar>

    <main style="max-width:640px;margin:0 auto;padding:2.5rem 1.5rem;" class="animate-in">

      <!-- Header -->
      <header style="margin-bottom:2.5rem;">
        <h1 style="font-size:clamp(1.8rem,4vw,2.4rem);font-weight:800;letter-spacing:-0.04em;margin-bottom:0.3rem;">
          {{ isEdit ? 'Edit' : 'Create' }} Plan
        </h1>
        <p style="color:var(--text-secondary);">Set your schedule and payment terms.</p>
      </header>

      <div class="card" style="padding:2rem;">
        <form (submit)="save()">

          <!-- Name -->
          <div style="margin-bottom:1.75rem;">
            <label class="input-label">Plan Name</label>
            <input type="text" [(ngModel)]="plan.name" name="name" class="input" placeholder="e.g. Math Tutoring" required>
          </div>

          <!-- Days -->
          <div style="margin-bottom:1.75rem;">
            <label class="input-label">Session Days</label>
            <app-day-selector
              [selectedDays]="plan.sessionDays"
              (selectedDaysChange)="onDaysChange($event)">
            </app-day-selector>
            <p *ngIf="plan.sessionDays.length === 0" style="color:var(--danger);font-size:0.78rem;font-weight:600;margin-top:0.4rem;">Select at least one day</p>
          </div>

          <!-- Sessions Until Payment -->
          <div style="margin-bottom:1.75rem;">
            <label class="input-label">Sessions Until Payment</label>
            <div style="display:flex;align-items:center;gap:0.75rem;">
              <button type="button" (click)="step(-1)" class="btn btn-ghost btn-icon" style="font-size:1.2rem;font-weight:800;">−</button>
              <div style="flex:1;height:48px;background:var(--bg-elevated);border:1.5px solid var(--border);border-radius:10px;display:flex;align-items:center;justify-content:center;font-family:'JetBrains Mono',monospace;font-size:1.3rem;font-weight:700;color:var(--accent);">
                {{ plan.sessionsUntilPayment }}
              </div>
              <button type="button" (click)="step(1)" class="btn btn-ghost btn-icon" style="font-size:1.2rem;font-weight:800;">+</button>
            </div>
          </div>

          <!-- Amount + Currency -->
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:1.75rem;">
            <div>
              <label class="input-label">Amount</label>
              <input type="number" [(ngModel)]="plan.paymentAmount" name="amount" class="input font-mono" required>
            </div>
            <div>
              <label class="input-label">Currency</label>
              <select [(ngModel)]="plan.currency" name="currency" class="input" style="cursor:pointer;">
                <option value="GEL">GEL</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
            </div>
          </div>

          <!-- Start Date -->
          <div style="margin-bottom:2rem;">
            <label class="input-label">Start Tracking From</label>
            <input type="date" [(ngModel)]="plan.startDate" name="startDate" class="input font-mono" required>
          </div>

          <!-- Actions -->
          <div style="display:flex;gap:0.75rem;padding-top:1.25rem;border-top:1px solid var(--border);">
            <a routerLink="/" class="btn btn-ghost" style="flex:1;text-align:center;">Cancel</a>
            <button type="submit" class="btn btn-primary" style="flex:2;" [disabled]="!isValid()">
              {{ isEdit ? 'Save Changes' : 'Create Plan' }}
            </button>
          </div>
        </form>
      </div>
    </main>
  `
})
export class PlanFormComponent implements OnInit {
  planService = inject(PlanService);
  dateService = inject(DateService);
  router = inject(Router);
  route = inject(ActivatedRoute);

  isEdit = false;
  plan: any = {
    name: '',
    sessionDays: [] as DayOfWeek[],
    sessionsUntilPayment: 8,
    paymentAmount: 100,
    currency: 'GEL',
    startDate: this.dateService.formatDate(new Date())
  };

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      const existing = this.planService.plans().find(p => p.id === id);
      if (existing) {
        this.isEdit = true;
        this.plan = { ...existing, startDate: existing.startDate.split('T')[0] };
      }
    }
  }

  step(n: number) {
    this.plan.sessionsUntilPayment = Math.max(1, this.plan.sessionsUntilPayment + n);
  }

  onDaysChange(days: DayOfWeek[]) {
    // Create a new object reference so Angular change detection picks up the update
    this.plan = { ...this.plan, sessionDays: days };
  }

  isValid() {
    return this.plan.name.trim() && this.plan.sessionDays.length > 0 && this.plan.paymentAmount > 0;
  }

  save() {
    if (this.isValid()) {
      if (this.isEdit) {
        const updatedPlans = this.planService.plans().map(p => p.id === this.plan.id ? this.plan : p);
        this.planService.plans.set(updatedPlans);
      } else {
        this.planService.addPlan(this.plan);
      }
      this.router.navigate(['/']);
    }
  }
}
