import { Component, input } from '@angular/core';
import { TagModule } from 'primeng/tag';

export type BadgeSeverity = 'success' | 'warn' | 'danger' | 'info' | 'secondary';

/**
 * StatusBadgeComponent - Reusable badge for displaying entity statuses.
 * Follows SRP: only renders a styled status tag.
 */
@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [TagModule],
  templateUrl: './status-badge.component.html',
})
export class StatusBadgeComponent {
  label = input.required<string>();
  severity = input<BadgeSeverity>('info');
}
