import { Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { SkeletonModule } from 'primeng/skeleton';
import { BadgeModule } from 'primeng/badge';
import { DialogModule } from 'primeng/dialog';
import { HotelFormComponent } from '../hotel-form/hotel-form.component';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { HotelStore } from '../../../../core/store/hotel.store';
import { Hotel } from '../../../../core/models';

@Component({
  selector: 'app-hotel-list',
  standalone: true,
  imports: [
    TableModule, ButtonModule, InputTextModule, TooltipModule,
    SkeletonModule, BadgeModule, DialogModule, StatusBadgeComponent,
    PageHeaderComponent, HotelFormComponent, CurrencyPipe, DatePipe,
  ],
  templateUrl: './hotel-list.component.html',
})
export class HotelListComponent implements OnInit {
  protected readonly store = inject(HotelStore);
  private readonly router = inject(Router);

  dialogVisible = false;
  editingHotel: Hotel | null = null;

  ngOnInit(): void {
    this.store.loadHotels();
  }

  openNewHotelDialog(): void {
    this.editingHotel = null;
    this.dialogVisible = true;
  }

  openEditDialog(hotel: Hotel): void {
    this.editingHotel = { ...hotel };
    this.dialogVisible = true;
  }

  toggleStatus(hotel: Hotel): void {
    this.store.toggleHotelStatus(hotel.id);
  }

  goToRooms(hotel: Hotel): void {
    this.router.navigate(['/admin/hotels', hotel.id, 'rooms']);
  }

  onHotelSaved(data: { hotel: Partial<Hotel>; isNew: boolean }): void {
    if (data.isNew) {
      this.store.createHotel(data.hotel as any);
    } else if (this.editingHotel) {
      this.store.updateHotel(this.editingHotel.id, data.hotel);
    }
    this.dialogVisible = false;
  }

  getStarsArray(count: number): number[] {
    return Array(count).fill(0);
  }
}
