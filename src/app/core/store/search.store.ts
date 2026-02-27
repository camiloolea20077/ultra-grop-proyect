import { Injectable, signal } from '@angular/core';
import { SearchCriteria } from '../models/search.model';
import { Hotel } from '../models/hotel.model';
import { Room } from '../models/room.model';

/**
 * SearchStore - Maintains search context across traveler navigation flow.
 * Ensures state is preserved when navigating between search → detail → booking.
 */
@Injectable({ providedIn: 'root' })
export class SearchStore {
  private readonly _criteria = signal<SearchCriteria | null>(null);
  private readonly _selectedHotel = signal<Hotel | null>(null);
  private readonly _selectedRoom = signal<Room | null>(null);

  readonly criteria = this._criteria.asReadonly();
  readonly selectedHotel = this._selectedHotel.asReadonly();
  readonly selectedRoom = this._selectedRoom.asReadonly();

  setCriteria(criteria: SearchCriteria): void {
    this._criteria.set(criteria);
  }

  setSelectedHotel(hotel: Hotel): void {
    this._selectedHotel.set(hotel);
    this._selectedRoom.set(null);
  }

  setSelectedRoom(room: Room): void {
    this._selectedRoom.set(room);
  }

  clear(): void {
    this._criteria.set(null);
    this._selectedHotel.set(null);
    this._selectedRoom.set(null);
  }
}
