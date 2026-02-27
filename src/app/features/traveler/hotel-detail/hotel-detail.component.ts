import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { SkeletonModule } from 'primeng/skeleton';
import { ChipModule } from 'primeng/chip';
import { CurrencyPipe } from '@angular/common';
import { Hotel } from '../../../core/models/hotel.model';
import { Room, ROOM_LOCATION_LABELS, ROOM_TYPE_LABELS } from '../../../core/models/room.model';
import { HotelService } from '../../../core/services/hotel.service';
import { RoomService } from '../../../core/services/room.service';
import { SearchStore } from '../../../core/store/search.store';

@Component({
  selector: 'app-hotel-detail',
  standalone: true,
  imports: [ButtonModule, CardModule, SkeletonModule, ChipModule, CurrencyPipe],
  templateUrl: './hotel-detail.component.html',
})
export class HotelDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly hotelService = inject(HotelService);
  private readonly roomService = inject(RoomService);
  protected readonly searchStore = inject(SearchStore);

  protected hotel = signal<Hotel | null>(null);
  protected rooms = signal<Room[]>([]);
  protected selectedRoom = signal<Room | null>(null);
  protected loading = signal(true);

  ngOnInit(): void {
    const hotelId = this.route.snapshot.params['hotelId'];
    this.loadHotel(hotelId);
    this.loadRooms(hotelId);
  }

  private loadHotel(id: string): void {
    // Try from store first
    const storeHotel = this.searchStore.selectedHotel();
    if (storeHotel?.id === id) {
      this.hotel.set(storeHotel);
    } else {
      this.hotelService.getById(id).subscribe({ next: (h) => this.hotel.set(h) });
    }
  }

  private loadRooms(hotelId: string): void {
    this.roomService.getAvailableByHotel(hotelId).subscribe({
      next: (rooms) => {
        this.rooms.set(rooms);
        this.loading.set(false);
      },
    });
  }

  selectRoom(room: Room): void {
    this.selectedRoom.set(this.selectedRoom()?.id === room.id ? null : room);
  }

  proceedToBooking(room: Room): void {
    this.searchStore.setSelectedRoom(room);
    this.router.navigate(['/traveler/booking']);
  }

  goBack(): void {
    this.router.navigate(['/traveler/search']);
  }

  getRoomTypeLabel(type: string): string {
    return ROOM_TYPE_LABELS[type as keyof typeof ROOM_TYPE_LABELS] ?? type;
  }

  getLocationLabel(location: string): string {
    return ROOM_LOCATION_LABELS[location as keyof typeof ROOM_LOCATION_LABELS] ?? location;
  }

  getStarsArray(n: number): number[] {
    return Array(n).fill(0);
  }
}
