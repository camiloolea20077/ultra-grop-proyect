import { Injectable, signal } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import {
  CreateReservationDto,
  Reservation,
} from '../models/reservation.model';
import { MOCK_RESERVATIONS } from '../../mocks/mock-data';

/**
 * ReservationService - Single responsibility: reservation operations.
 */
@Injectable({ providedIn: 'root' })
export class ReservationService {
  private readonly _reservations = signal<Reservation[]>([...MOCK_RESERVATIONS]);

  readonly reservations = this._reservations.asReadonly();

  getAll(): Observable<Reservation[]> {
    return of(this._reservations()).pipe(delay(300));
  }

  getByHotel(hotelId: string): Observable<Reservation[]> {
    return of(this._reservations().filter((r) => r.hotelId === hotelId)).pipe(delay(250));
  }

  getById(id: string): Observable<Reservation> {
    const reservation = this._reservations().find((r) => r.id === id);
    if (!reservation) return throwError(() => new Error(`Reservation ${id} not found`));
    return of({ ...reservation }).pipe(delay(200));
  }

  create(dto: CreateReservationDto, totalCost: number, hotelName: string, roomType: string): Observable<Reservation> {
    const newReservation: Reservation = {
      ...dto,
      id: this.generateId(),
      hotelName,
      roomType,
      totalCost,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };
    this._reservations.update((reservations) => [...reservations, newReservation]);
    return of(newReservation).pipe(delay(500));
  }

  calculateTotalCost(baseCost: number, taxes: number, nights: number): number {
    return (baseCost + taxes) * nights;
  }

  calculateNights(checkIn: string, checkOut: string): number {
    const msPerDay = 1000 * 60 * 60 * 24;
    const start = new Date(checkIn).getTime();
    const end = new Date(checkOut).getTime();
    return Math.max(1, Math.round((end - start) / msPerDay));
  }

  private generateId(): string {
    return 'res' + Date.now().toString(36);
  }
}
