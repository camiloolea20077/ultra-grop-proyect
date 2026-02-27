import { Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { SkeletonModule } from 'primeng/skeleton';
import { CarouselModule } from 'primeng/carousel';
import { Hotel } from '../../../core/models/hotel.model';
import { HotelService } from '../../../core/services/hotel.service';
import { SearchStore } from '../../../core/store/search.store';
import { CustomValidators } from '../../../shared/validators/custom.validators';
import { CurrencyPipe } from '@angular/common';

const CITIES = ['Bogotá', 'Medellín', 'Cali', 'Cartagena', 'Santa Marta', 'Barranquilla', 'Bucaramanga', 'Pereira'];

@Component({
  selector: 'app-hotel-search',
  standalone: true,
  imports: [
    ReactiveFormsModule, SelectModule, DatePickerModule,
    ButtonModule, CardModule, SkeletonModule, CurrencyPipe,
    CarouselModule,
  ],
  templateUrl: './hotel-search.component.html',
})
export class HotelSearchComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly hotelService = inject(HotelService);
  protected readonly searchStore = inject(SearchStore);

  protected readonly cities = CITIES;
  protected readonly today = new Date();
  protected results = signal<Hotel[]>([]);
  protected loading = signal(false);
  protected searched = signal(false);

  protected readonly carouselResponsiveOptions = [
    { breakpoint: '1400px', numVisible: 3, numScroll: 1 },
    { breakpoint: '900px', numVisible: 2, numScroll: 1 },
    { breakpoint: '560px', numVisible: 1, numScroll: 1 },
  ];

  protected readonly heroStats = [
    { icon: 'pi pi-building', label: '15+ hoteles disponibles' },
    { icon: 'pi pi-map-marker', label: '8 ciudades de Colombia' },
    { icon: 'pi pi-shield', label: 'Reserva 100% segura' },
    { icon: 'pi pi-star-fill', label: 'Los mejores precios' },
  ];

  private allHotels: Hotel[] = [];

  searchForm!: FormGroup;

  ngOnInit(): void {
    this.buildForm();
    this.loadHotels();
    this.restoreCriteria();
  }

  private buildForm(): void {
    this.searchForm = this.fb.group({
      city: ['', Validators.required],
      checkIn: [null, [Validators.required, CustomValidators.notPastDate()]],
      checkOut: [null],
    });
  }

  private loadHotels(): void {
    this.hotelService.getAll().subscribe({
      next: (hotels) => {
        this.allHotels = hotels.filter((h) => h.enabled);
      },
    });
  }

  private restoreCriteria(): void {
    const criteria = this.searchStore.criteria();
    if (criteria) {
      this.searchForm.patchValue({ city: criteria.city });
    }
  }

  onSearch(): void {
    if (this.searchForm.invalid) {
      this.searchForm.markAllAsTouched();
      return;
    }

    const { city, checkIn, checkOut } = this.searchForm.value;
    this.loading.set(true);
    this.searched.set(true);

    this.searchStore.setCriteria({
      city,
      checkIn: checkIn.toISOString().split('T')[0],
      checkOut: checkOut ? checkOut.toISOString().split('T')[0] : undefined,
    });

    setTimeout(() => {
      const filtered = this.allHotels.filter((h) =>
        h.city.toLowerCase().includes(city.toLowerCase())
      );
      this.results.set(filtered);
      this.loading.set(false);
    }, 600);
  }

  selectHotel(hotel: Hotel): void {
    this.searchStore.setSelectedHotel(hotel);
    this.router.navigate(['/traveler/hotels', hotel.id]);
  }

  getStarsArray(n: number): number[] {
    return Array(n).fill(0);
  }

  getMinPrice(hotelId: string): number {
    const { MOCK_ROOMS } = require('../../../mocks/mock-data');
    const rooms = MOCK_ROOMS.filter((r: any) => r.hotelId === hotelId && r.enabled);
    if (!rooms.length) return 0;
    return Math.min(...rooms.map((r: any) => r.baseCost + r.taxes));
  }

  isInvalid(field: string): boolean {
    const ctrl = this.searchForm.get(field);
    return !!(ctrl?.invalid && ctrl?.touched);
  }
}
