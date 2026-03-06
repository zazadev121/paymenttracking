import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-glass-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card" [ngClass]="customClass">
      <ng-content></ng-content>
    </div>
  `
})
export class GlassCard {
  @Input() customClass: string = '';
}
