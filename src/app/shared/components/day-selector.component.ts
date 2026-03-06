import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DayOfWeek } from '../../core/models/app.models';

@Component({
  selector: 'app-day-selector',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="day-grid">
      @for (day of days; track day.value) {
        <button
          type="button"
          (click)="toggle(day.value)"
          class="day-btn"
          [class.active]="selectedDays.includes(day.value)">
          {{ day.short }}
        </button>
      }
    </div>
  `
})
export class DaySelector {
  @Input() selectedDays: DayOfWeek[] = [];
  @Output() selectedDaysChange = new EventEmitter<DayOfWeek[]>();

  days: { label: string, short: string, value: DayOfWeek }[] = [
    { label: 'Monday',    short: 'Mon', value: 'monday' },
    { label: 'Tuesday',   short: 'Tue', value: 'tuesday' },
    { label: 'Wednesday', short: 'Wed', value: 'wednesday' },
    { label: 'Thursday',  short: 'Thu', value: 'thursday' },
    { label: 'Friday',    short: 'Fri', value: 'friday' },
    { label: 'Saturday',  short: 'Sat', value: 'saturday' },
    { label: 'Sunday',    short: 'Sun', value: 'sunday' },
  ];

  toggle(day: DayOfWeek) {
    const updated = this.selectedDays.includes(day)
      ? this.selectedDays.filter(d => d !== day)
      : [...this.selectedDays, day];
    this.selectedDaysChange.emit(updated);
  }
}
