import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-progress-bar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="progress-wrapper">
      <div class="progress-header">
        <span>Progress</span>
        <span [style.color]="percentage >= 100 ? 'var(--amber)' : 'var(--accent)'">{{ value }} / {{ max }} sessions</span>
      </div>
      <div class="progress-track">
        <div
          class="progress-fill"
          [class.green]="percentage < 100"
          [class.amber]="percentage >= 100"
          [style.width.%]="clampedPercentage">
        </div>
      </div>
    </div>
  `
})
export class ProgressBar {
  @Input() value: number = 0;
  @Input() max: number = 100;

  get percentage(): number {
    return (this.value / this.max) * 100;
  }

  get clampedPercentage(): number {
    return Math.min(100, Math.max(0, this.percentage));
  }
}
