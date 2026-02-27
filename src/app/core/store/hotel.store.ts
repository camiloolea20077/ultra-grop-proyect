import { Injectable, computed, inject, signal } from '@angular/core';
import { Hotel } from '../models/hotel.model';
import { HotelService } from '../services/hotel.service';
import { NotificationService } from '../services/notification.service';
import { CreateHotelDto, UpdateHotelDto } from '../models/hotel.model';
import { finalize } from 'rxjs/operators';

export interface HotelState {
  hotels: Hotel[];
  selectedHotel: Hotel | null;
  loading: boolean;
  error: string | null;
}

/**
 * HotelStore - Manages hotel state using Angular Signals.
 * Separates state management from UI and service concerns (SRP).
 */
@Injectable({ providedIn: 'root' })
export class HotelStore {
  private readonly hotelService = inject(HotelService);
  private readonly notificationService = inject(NotificationService);

  // Private writable signals
  private readonly _hotels = signal<Hotel[]>([]);
  private readonly _selectedHotel = signal<Hotel | null>(null);
  private readonly _loading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);

  // Public read-only signals
  readonly hotels = this._hotels.asReadonly();
  readonly selectedHotel = this._selectedHotel.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  // Computed signals
  readonly enabledHotels = computed(() => this._hotels().filter((h) => h.enabled));
  readonly disabledHotels = computed(() => this._hotels().filter((h) => !h.enabled));
  readonly totalHotels = computed(() => this._hotels().length);

  loadHotels(): void {
    this._loading.set(true);
    this._error.set(null);
    this.hotelService
      .getAll()
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (hotels) => this._hotels.set(hotels),
        error: (err) => this._setError(err),
      });
  }

  loadHotelById(id: string): void {
    this._loading.set(true);
    this.hotelService
      .getById(id)
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (hotel) => this._selectedHotel.set(hotel),
        error: (err) => this._setError(err),
      });
  }

  createHotel(dto: CreateHotelDto): void {
    this._loading.set(true);
    this.hotelService
      .create(dto)
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (hotel) => {
          this._hotels.update((list) => [...list, hotel]);
          this.notificationService.success('Hotel creado', `${hotel.name} fue registrado exitosamente.`);
        },
        error: (err) => this._setError(err),
      });
  }

  updateHotel(id: string, dto: UpdateHotelDto): void {
    this._loading.set(true);
    this.hotelService
      .update(id, dto)
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (hotel) => {
          this._hotels.update((list) => list.map((h) => (h.id === id ? hotel : h)));
          this.notificationService.success('Hotel actualizado', `${hotel.name} fue modificado.`);
        },
        error: (err) => this._setError(err),
      });
  }

  toggleHotelStatus(id: string): void {
    this.hotelService.toggleStatus(id).subscribe({
      next: (hotel) => {
        this._hotels.update((list) => list.map((h) => (h.id === id ? hotel : h)));
        const action = hotel.enabled ? 'habilitado' : 'deshabilitado';
        this.notificationService.info(`Hotel ${action}`, hotel.name);
      },
      error: (err) => this._setError(err),
    });
  }

  selectHotel(hotel: Hotel | null): void {
    this._selectedHotel.set(hotel);
  }

  private _setError(err: Error): void {
    this._error.set(err.message);
    this.notificationService.error('Error', err.message);
  }
}
