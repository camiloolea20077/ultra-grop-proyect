import { Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { SkeletonModule } from 'primeng/skeleton';
import { TooltipModule } from 'primeng/tooltip';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { ReservationService } from '../../../../core/services/reservation.service';
import { HotelService } from '../../../../core/services/hotel.service';
import { Reservation, RESERVATION_STATUS_LABELS, RESERVATION_STATUS_SEVERITY } from '../../../../core/models';

@Component({
  selector: 'app-reservation-list',
  standalone: true,
  imports: [
    TableModule, ButtonModule, SelectModule, TagModule, SkeletonModule,
    TooltipModule, CurrencyPipe, DatePipe, FormsModule,
    PageHeaderComponent, StatusBadgeComponent,
  ],
  templateUrl: './reservation-list.component.html',
})
export class ReservationListComponent implements OnInit {
  private readonly reservationService = inject(ReservationService);
  private readonly hotelService = inject(HotelService);

  reservations = signal<Reservation[]>([]);
  loading = signal(false);
  selectedReservation = signal<Reservation | null>(null);
  selectedHotelId: string | null = null;
  hotelOptions: { label: string; value: string }[] = [];
  private allReservations: Reservation[] = [];

  ngOnInit(): void {
    this.loading.set(true);
    this.reservationService.getAll().subscribe({
      next: (data) => {
        this.allReservations = data;
        this.reservations.set(data);
        this.loading.set(false);
      },
    });
    this.hotelService.getAll().subscribe({
      next: (hotels) => {
        this.hotelOptions = hotels.map((h) => ({ label: h.name, value: h.id }));
      },
    });
  }

  onHotelFilter(): void {
    if (this.selectedHotelId) {
      this.reservations.set(this.allReservations.filter((r) => r.hotelId === this.selectedHotelId));
    } else {
      this.reservations.set(this.allReservations);
    }
  }

  viewDetail(reservation: Reservation): void {
    this.selectedReservation.set(reservation);
  }

  getStatusLabel(status: string): string {
    return RESERVATION_STATUS_LABELS[status as keyof typeof RESERVATION_STATUS_LABELS] ?? status;
  }

  getStatusSeverity(status: string): any {
    return RESERVATION_STATUS_SEVERITY[status as keyof typeof RESERVATION_STATUS_SEVERITY] ?? 'info';
  }
}
