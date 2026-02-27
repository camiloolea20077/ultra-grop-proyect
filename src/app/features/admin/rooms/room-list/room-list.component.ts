import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { SkeletonModule } from 'primeng/skeleton';
import { TooltipModule } from 'primeng/tooltip';
import { CurrencyPipe } from '@angular/common';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { RoomFormComponent } from '../room-form/room-form.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { RoomStore } from '../../../../core/store/room.store';
import { HotelStore } from '../../../../core/store/hotel.store';
import { Room, ROOM_LOCATION_LABELS, ROOM_TYPE_LABELS } from '../../../../core/models';

@Component({
  selector: 'app-room-list',
  standalone: true,
  imports: [
    TableModule, ButtonModule, DialogModule, SkeletonModule,
    TooltipModule, CurrencyPipe, StatusBadgeComponent,
    PageHeaderComponent, RoomFormComponent,
  ],
  templateUrl: './room-list.component.html',
})
export class RoomListComponent implements OnInit {
  protected readonly roomStore = inject(RoomStore);
  protected readonly hotelStore = inject(HotelStore);
  protected readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  hotelId!: string;
  dialogVisible = false;
  editingRoom: Room | null = null;

  ngOnInit(): void {
    this.hotelId = this.route.snapshot.params['hotelId'];
    this.hotelStore.loadHotelById(this.hotelId);
    this.roomStore.loadRoomsByHotel(this.hotelId);
  }

  openNewRoomDialog(): void {
    this.editingRoom = null;
    this.dialogVisible = true;
  }

  openEditDialog(room: Room): void {
    this.editingRoom = { ...room };
    this.dialogVisible = true;
  }

  toggleStatus(room: Room): void {
    this.roomStore.toggleRoomStatus(room.id);
  }

  onRoomSaved(data: { room: Partial<Room>; isNew: boolean }): void {
    if (data.isNew) {
      this.roomStore.createRoom({ ...data.room, hotelId: this.hotelId } as any);
    } else if (this.editingRoom) {
      this.roomStore.updateRoom(this.editingRoom.id, data.room);
    }
    this.dialogVisible = false;
  }

  getRoomTypeLabel(type: string): string {
    return ROOM_TYPE_LABELS[type as keyof typeof ROOM_TYPE_LABELS] ?? type;
  }

  getLocationLabel(location: string): string {
    return ROOM_LOCATION_LABELS[location as keyof typeof ROOM_LOCATION_LABELS] ?? location;
  }
}
