import { Injectable } from '@angular/core';
import { DayOfWeek } from '../models/app.models';

@Injectable({
  providedIn: 'root'
})
export class DateService {
  
  /**
   * Returns true if a given date matches one of the session days.
   */
  isSessionDay(date: Date, sessionDays: DayOfWeek[]): boolean {
    const days: DayOfWeek[] = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const currentDay = days[date.getDay()];
    return sessionDays.includes(currentDay);
  }

  /**
   * Formats a date to YYYY-MM-DD string using LOCAL timezone to avoid UTC shift bugs.
   */
  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Returns an array of dates between start and end that match the session days.
   */
  getDatesInRange(start: Date, end: Date, sessionDays: DayOfWeek[]): Date[] {
    const dates: Date[] = [];
    let current = new Date(start);
    current.setHours(0, 0, 0, 0);
    
    const stopAt = new Date(end);
    stopAt.setHours(23, 59, 59, 999);

    while (current <= stopAt) {
      if (this.isSessionDay(current, sessionDays)) {
        dates.push(new Date(current));
      }
      current.setDate(current.getDate() + 1);
    }
    return dates;
  }

  /**
   * Get days until a target date.
   */
  getDaysUntil(date: Date): number {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(date);
    target.setHours(0, 0, 0, 0);
    
    const diff = target.getTime() - today.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }
}
