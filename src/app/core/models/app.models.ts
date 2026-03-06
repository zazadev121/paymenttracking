export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
export type SessionStatus = 'attended' | 'missed' | 'upcoming';

export interface UserProfile {
  id: string;
  name: string;
  createdAt: string;
}

export interface PaymentPlan {
  id: string;
  userId: string;
  name: string;
  sessionDays: DayOfWeek[];
  sessionsUntilPayment: number;
  paymentAmount: number;
  currency: string;
  startDate: string; // ISO
  isActive: boolean;
  category?: string; // For auto-icon selection
}

export interface Session {
  id: string;
  planId: string;
  scheduledDate: string; // ISO
  status: SessionStatus;
  markedAt?: string; // ISO
}

export interface Payment {
  id: string;
  planId: string;
  amount: number;
  currency: string;
  paidAt: string; // ISO
  sessionsCovered: number;
  note?: string;
}

export interface AppState {
  user: UserProfile | null;
  plans: PaymentPlan[];
  payments: Payment[];
  sessionOverrides: Session[]; // User marked statuses
}
