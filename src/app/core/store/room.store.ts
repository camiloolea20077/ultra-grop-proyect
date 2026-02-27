import { Injectable, computed, inject, signal } from '@angular/core';
import { Room } from '../models/room.model';
import { RoomService } from '../services/room.service';
import { NotificationService } from '../services/notification.service';
import { CreateRoomDto, UpdateRoomDto } from '../models/room.model';
import { finalize } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class RoomStore {
  private readonly roomService = inject(RoomService);
  private readonly notificationService = inject(NotificationService);

  private readonly _rooms = signal<Room[]>([]);
  private readonly _selectedRoom = signal<Room | null>(null);
  private readonly _loading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);
  private readonly _currentHotelId = signal<string | null>(null);

  readonly rooms = this._rooms.asReadonly();
  readonly selectedRoom = this._selectedRoom.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  readonly enabledRooms = computed(() => this._rooms().filter((r) => r.enabled));
  readonly totalRooms = computed(() => this._rooms().length);

  loadRoomsByHotel(hotelId: string): void {
    this._loading.set(true);
    this._currentHotelId.set(hotelId);
    this.roomService
      .getByHotel(hotelId)
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (rooms) => this._rooms.set(rooms),
        error: (err) => this._setError(err),
      });
  }

  loadAvailableRooms(hotelId: string): void {
    this._loading.set(true);
    this.roomService
      .getAvailableByHotel(hotelId)
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (rooms) => this._rooms.set(rooms),
        error: (err) => this._setError(err),
      });
  }

  createRoom(dto: CreateRoomDto): void {
    this._loading.set(true);
    this.roomService
      .create(dto)
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (room) => {
          this._rooms.update((list) => [...list, room]);
          this.notificationService.success('Habitación creada', 'La habitación fue registrada exitosamente.');
        },
        error: (err) => this._setError(err),
      });
  }

  updateRoom(id: string, dto: UpdateRoomDto): void {
    this._loading.set(true);
    this.roomService
      .update(id, dto)
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (room) => {
          this._rooms.update((list) => list.map((r) => (r.id === id ? room : r)));
          this.notificationService.success('Habitación actualizada', 'Los cambios fueron guardados.');
        },
        error: (err) => this._setError(err),
      });
  }

  toggleRoomStatus(id: string): void {
    this.roomService.toggleStatus(id).subscribe({
      next: (room) => {
        this._rooms.update((list) => list.map((r) => (r.id === id ? room : r)));
        const action = room.enabled ? 'habilitada' : 'deshabilitada';
        this.notificationService.info(`Habitación ${action}`, `Tipo: ${room.type}`);
      },
      error: (err) => this._setError(err),
    });
  }

  selectRoom(room: Room | null): void {
    this._selectedRoom.set(room);
  }

  private _setError(err: Error): void {
    this._error.set(err.message);
    this.notificationService.error('Error', err.message);
  }
}
