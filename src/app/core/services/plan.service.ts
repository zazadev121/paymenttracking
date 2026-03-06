import { Injectable, signal, inject, computed } from '@angular/core';
import { StorageService } from './storage.service';
import { DateService } from './date.service';
import { UserService } from './user.service';
import { PaymentPlan, Session, Payment, SessionStatus, DayOfWeek } from '../models/app.models';

@Injectable({
  providedIn: 'root'
})
export class PlanService {
  private storage = inject(StorageService);
  private dateService = inject(DateService);
  private userService = inject(UserService);

  // Core State Signals
  plans = signal<PaymentPlan[]>(this.storage.getItem<PaymentPlan[]>('plans') || []);
  payments = signal<Payment[]>(this.storage.getItem<Payment[]>('payments') || []);
  sessionOverrides = signal<Session[]>(this.storage.getItem<Session[]>('session_overrides') || []);

  constructor() {
    this.checkAndSeedDemoData();
  }

  /**
   * Generates all sessions for a plan from its start date until 4 weeks into the future.
   * Merges with user-marked status overrides.
   */
  getSessionsForPlan(planId: string): Session[] {
    const plan = this.plans().find(p => p.id === planId);
    if (!plan) return [];

    const startDate = new Date(plan.startDate);
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 28); // 4 weeks future

    const sessionDates = this.dateService.getDatesInRange(startDate, endDate, plan.sessionDays);
    const overrides = this.sessionOverrides().filter(s => s.planId === planId);

    return sessionDates.map(date => {
      const dateStr = this.dateService.formatDate(date);
      const override = overrides.find(o => o.scheduledDate === dateStr);
      
      return override || {
        id: crypto.randomUUID(),
        planId,
        scheduledDate: dateStr,
        status: 'upcoming' as SessionStatus
      };
    }).sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
  }

  /**
   * Logic: Count 'attended' sessions since the last payment date or plan start date.
   */
  getAttendedCountSinceLastPayment(planId: string): number {
    const plan = this.plans().find(p => p.id === planId);
    if (!plan) return 0;

    const planPayments = this.payments()
      .filter(p => p.planId === planId)
      .sort((a, b) => b.paidAt.localeCompare(a.paidAt));

    const cutoffDate = planPayments.length > 0 ? planPayments[0].paidAt : plan.startDate;
    
    return this.sessionOverrides()
      .filter(s => s.planId === planId && s.status === 'attended' && s.scheduledDate >= cutoffDate.split('T')[0])
      .length;
  }

  markSessionStatus(planId: string, dateStr: string, status: SessionStatus): void {
    const currentOverrides = this.sessionOverrides();
    const existingIndex = currentOverrides.findIndex(s => s.planId === planId && s.scheduledDate === dateStr);

    let updatedOverrides = [...currentOverrides];
    if (existingIndex > -1) {
      updatedOverrides[existingIndex] = { ...updatedOverrides[existingIndex], status, markedAt: new Date().toISOString() };
    } else {
      updatedOverrides.push({
        id: crypto.randomUUID(),
        planId,
        scheduledDate: dateStr,
        status,
        markedAt: new Date().toISOString()
      });
    }

    this.sessionOverrides.set(updatedOverrides);
    this.storage.setItem('session_overrides', updatedOverrides);
  }

  recordPayment(planId: string, amount: number, currency: string, sessionsCovered: number): void {
    const newPayment: Payment = {
      id: crypto.randomUUID(),
      planId,
      amount,
      currency,
      paidAt: new Date().toISOString(),
      sessionsCovered
    };

    const updatedPayments = [...this.payments(), newPayment];
    this.payments.set(updatedPayments);
    this.storage.setItem('payments', updatedPayments);
  }

  addPlan(planData: Omit<PaymentPlan, 'id' | 'userId' | 'isActive'>): void {
    const user = this.userService.currentUser();
    if (!user) return;

    const newPlan: PaymentPlan = {
      ...planData,
      id: crypto.randomUUID(),
      userId: user.id,
      isActive: true
    };

    const updatedPlans = [...this.plans(), newPlan];
    this.plans.set(updatedPlans);
    this.storage.setItem('plans', updatedPlans);
  }

  deletePlan(planId: string): void {
    const updatedPlans = this.plans().filter(p => p.id !== planId);
    this.plans.set(updatedPlans);
    this.storage.setItem('plans', updatedPlans);
    
    // Cleanup related data
    const updatedPayments = this.payments().filter(p => p.planId !== planId);
    this.payments.set(updatedPayments);
    this.storage.setItem('payments', updatedPayments);

    const updatedOverrides = this.sessionOverrides().filter(s => s.planId !== planId);
    this.sessionOverrides.set(updatedOverrides);
    this.storage.setItem('session_overrides', updatedOverrides);
  }

  clearAllData(): void {
    this.plans.set([]);
    this.payments.set([]);
    this.sessionOverrides.set([]);
    this.storage.clear();
    this.userService.logout();
  }

  private checkAndSeedDemoData(): void {
    if (this.plans().length === 0 && !this.userService.isRegistered()) {
      // Seed logic for demo will be triggered by onboarding component 
      // or if we want it truly automatic on fresh load. 
      // The prompt says "Pre-populate if user skips onboarding".
    }
  }

  seedDemo(userName: string = 'Demo User'): void {
    this.userService.saveUser(userName);
    const userId = this.userService.currentUser()?.id || 'demo';

    const demoPlans: PaymentPlan[] = [
      {
        id: 'demo-math',
        userId,
        name: 'Math Teacher',
        sessionDays: ['tuesday', 'thursday'],
        sessionsUntilPayment: 8,
        paymentAmount: 100,
        currency: 'GEL',
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        isActive: true,
        category: 'math'
      },
      {
        id: 'demo-football',
        userId,
        name: 'Football Coach',
        sessionDays: ['monday', 'wednesday', 'friday'],
        sessionsUntilPayment: 10,
        paymentAmount: 180,
        currency: 'GEL',
        startDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
        isActive: true,
        category: 'football'
      }
    ];

    this.plans.set(demoPlans);
    this.storage.setItem('plans', demoPlans);
  }
}
