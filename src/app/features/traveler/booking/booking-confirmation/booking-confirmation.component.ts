import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ReservationStore } from '../../../../core/store/reservation.store';
import { SearchStore } from '../../../../core/store/search.store';
import { Reservation } from '../../../../core/models/reservation.model';
import { GENDER_LABELS, DOCUMENT_TYPE_LABELS } from '../../../../core/models/guest.model';

@Component({
  selector: 'app-booking-confirmation',
  standalone: true,
  imports: [ButtonModule, DividerModule, CurrencyPipe, DatePipe],
  templateUrl: './booking-confirmation.component.html',
})
export class BookingConfirmationComponent implements OnInit {
  protected readonly router = inject(Router);
  private readonly reservationStore = inject(ReservationStore);
  private readonly searchStore = inject(SearchStore);

  protected reservation: Reservation | null = null;

  ngOnInit(): void {
    this.reservation = this.reservationStore.lastCreated();
    if (!this.reservation) {
      this.router.navigate(['/traveler/search']);
    }
  }

  getGenderLabel(g: string): string {
    return GENDER_LABELS[g as keyof typeof GENDER_LABELS] ?? g;
  }

  getDocTypeLabel(d: string): string {
    return DOCUMENT_TYPE_LABELS[d as keyof typeof DOCUMENT_TYPE_LABELS] ?? d;
  }

  newSearch(): void {
    this.reservationStore.clearLastCreated();
    this.searchStore.clear();
    this.router.navigate(['/traveler/search']);
  }
}
