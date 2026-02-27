import { Component, input, output } from '@angular/core';
import { ButtonModule } from 'primeng/button';

/**
 * PageHeaderComponent - Reusable page header with title, subtitle and optional action button.
 */
@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [ButtonModule],
  templateUrl: './page-header.component.html',
})
export class PageHeaderComponent {
  title = input.required<string>();
  subtitle = input<string>();
  actionLabel = input<string>();
  actionIcon = input<string>();
  action = output<void>();
}
