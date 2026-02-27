import { Injectable, signal } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay, tap } from 'rxjs/operators';
import { CreateHotelDto, Hotel, UpdateHotelDto } from '../models/hotel.model';
import { MOCK_HOTELS } from '../../mocks/mock-data';


@Injectable({ providedIn: 'root' })
export class HotelService {
  private readonly _hotels = signal<Hotel[]>([...MOCK_HOTELS]);

  readonly hotels = this._hotels.asReadonly();

  getAll(): Observable<Hotel[]> {
    return of(this._hotels()).pipe(delay(300));
  }

  getById(id: string): Observable<Hotel> {
    const hotel = this._hotels().find((h) => h.id === id);
    if (!hotel) return throwError(() => new Error(`Hotel ${id} not found`));
    return of({ ...hotel }).pipe(delay(200));
  }

  getByCity(city: string): Observable<Hotel[]> {
    const result = this._hotels().filter(
      (h) => h.enabled && h.city.toLowerCase().includes(city.toLowerCase())
    );
    return of(result).pipe(delay(300));
  }

  create(dto: CreateHotelDto): Observable<Hotel> {
    const newHotel: Hotel = {
      ...dto,
      id: this.generateId(),
      enabled: true,
      createdAt: new Date().toISOString(),
    };
    this._hotels.update((hotels) => [...hotels, newHotel]);
    return of(newHotel).pipe(delay(400));
  }

  update(id: string, dto: UpdateHotelDto): Observable<Hotel> {
    let updated: Hotel | undefined;
    this._hotels.update((hotels) =>
      hotels.map((h) => {
        if (h.id === id) {
          updated = { ...h, ...dto };
          return updated;
        }
        return h;
      })
    );
    if (!updated) return throwError(() => new Error(`Hotel ${id} not found`));
    return of(updated).pipe(delay(400));
  }

  toggleStatus(id: string): Observable<Hotel> {
    let updated: Hotel | undefined;
    this._hotels.update((hotels) =>
      hotels.map((h) => {
        if (h.id === id) {
          updated = { ...h, enabled: !h.enabled };
          return updated;
        }
        return h;
      })
    );
    if (!updated) return throwError(() => new Error(`Hotel ${id} not found`));
    return of(updated).pipe(delay(300));
  }

  private generateId(): string {
    return 'h' + Date.now().toString(36);
  }
}
