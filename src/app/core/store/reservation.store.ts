import { Injectable, computed, inject, signal } from '@angular/core';
import { Reservation } from '../models/reservation.model';
import { ReservationService } from '../services/reservation.service';
import { NotificationService } from '../services/notification.service';
import { CreateReservationDto } from '../models/reservation.model';
import { Room } from '../models/room.model';
import { Hotel } from '../models/hotel.model';
import { ROOM_TYPE_LABELS } from '../models/room.model';
import { finalize } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ReservationStore {
  private readonly reservationService = inject(ReservationService);
  private readonly notificationService = inject(NotificationService);

  private readonly _reservations = signal<Reservation[]>([]);
  private readonly _lastCreated = signal<Reservation | null>(null);
  private readonly _loading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);

  readonly reservations = this._reservations.asReadonly();
  readonly lastCreated = this._lastCreated.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  readonly confirmedReservations = computed(() =>
    this._reservations().filter((r) => r.status === 'confirmed')
  );

  loadReservationsByHotel(hotelId: string): void {
    this._loading.set(true);
    this.reservationService
      .getByHotel(hotelId)
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (res) => this._reservations.set(res),
        error: (err) => this._setError(err),
      });
  }

  createReservation(dto: CreateReservationDto, hotel: Hotel, room: Room): void {
    this._loading.set(true);
    const nights = this.reservationService.calculateNights(dto.checkIn, dto.checkOut);
    const total = this.reservationService.calculateTotalCost(room.baseCost, room.taxes, nights);
    const roomTypeLabel = ROOM_TYPE_LABELS[room.type];

    this.reservationService
      .create(dto, total, hotel.name, roomTypeLabel)
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (reservation) => {
          this._reservations.update((list) => [...list, reservation]);
          this._lastCreated.set(reservation);
          this.notificationService.success(
            '¡Reserva confirmada!',
            `Tu reserva en ${hotel.name} fue procesada exitosamente.`
          );
        },
        error: (err) => this._setError(err),
      });
  }

  clearLastCreated(): void {
    this._lastCreated.set(null);
  }

  private _setError(err: Error): void {
    this._error.set(err.message);
    this.notificationService.error('Error al procesar reserva', err.message);
  }
}
