import { Injectable, signal } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { CreateRoomDto, Room, UpdateRoomDto } from '../models/room.model';
import { MOCK_ROOMS } from '../../mocks/mock-data';

/**
 * RoomService - Single responsibility: CRUD operations on rooms.
 */
@Injectable({ providedIn: 'root' })
export class RoomService {
  private readonly _rooms = signal<Room[]>([...MOCK_ROOMS]);

  readonly rooms = this._rooms.asReadonly();

  getAll(): Observable<Room[]> {
    return of(this._rooms()).pipe(delay(300));
  }

  getByHotel(hotelId: string): Observable<Room[]> {
    return of(this._rooms().filter((r) => r.hotelId === hotelId)).pipe(delay(250));
  }

  getAvailableByHotel(hotelId: string): Observable<Room[]> {
    return of(
      this._rooms().filter((r) => r.hotelId === hotelId && r.enabled)
    ).pipe(delay(250));
  }

  getById(id: string): Observable<Room> {
    const room = this._rooms().find((r) => r.id === id);
    if (!room) return throwError(() => new Error(`Room ${id} not found`));
    return of({ ...room }).pipe(delay(200));
  }

  create(dto: CreateRoomDto): Observable<Room> {
    const newRoom: Room = {
      ...dto,
      id: this.generateId(),
      enabled: true,
    };
    this._rooms.update((rooms) => [...rooms, newRoom]);
    return of(newRoom).pipe(delay(400));
  }

  update(id: string, dto: UpdateRoomDto): Observable<Room> {
    let updated: Room | undefined;
    this._rooms.update((rooms) =>
      rooms.map((r) => {
        if (r.id === id) {
          updated = { ...r, ...dto };
          return updated;
        }
        return r;
      })
    );
    if (!updated) return throwError(() => new Error(`Room ${id} not found`));
    return of(updated).pipe(delay(400));
  }

  toggleStatus(id: string): Observable<Room> {
    let updated: Room | undefined;
    this._rooms.update((rooms) =>
      rooms.map((r) => {
        if (r.id === id) {
          updated = { ...r, enabled: !r.enabled };
          return updated;
        }
        return r;
      })
    );
    if (!updated) return throwError(() => new Error(`Room ${id} not found`));
    return of(updated).pipe(delay(300));
  }

  getTotalPrice(room: Room): number {
    return room.baseCost + room.taxes;
  }

  private generateId(): string {
    return 'r' + Date.now().toString(36);
  }
}
