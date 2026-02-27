import { Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { CurrencyPipe } from '@angular/common';
import { SearchStore } from '../../../../core/store/search.store';
import { ReservationStore } from '../../../../core/store/reservation.store';
import { CustomValidators } from '../../../../shared/validators/custom.validators';

const GENDERS = [
  { label: 'Masculino', value: 'male' },
  { label: 'Femenino', value: 'female' },
  { label: 'Otro', value: 'other' },
];

const DOCUMENT_TYPES = [
  { label: 'Cédula de Ciudadanía', value: 'CC' },
  { label: 'Cédula de Extranjería', value: 'CE' },
  { label: 'Pasaporte', value: 'passport' },
  { label: 'Tarjeta de Identidad', value: 'TI' },
];

@Component({
  selector: 'app-booking-form',
  standalone: true,
  imports: [
    ReactiveFormsModule, InputTextModule, DatePickerModule,
    SelectModule, ButtonModule, DividerModule, CurrencyPipe,
  ],
  templateUrl: './booking-form.component.html',
})
export class BookingFormComponent implements OnInit {
  protected readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  protected readonly searchStore = inject(SearchStore);
  protected readonly reservationStore = inject(ReservationStore);

  protected readonly genders = GENDERS;
  protected readonly documentTypes = DOCUMENT_TYPES;
  protected readonly maxBirthDate = new Date(
    new Date().getFullYear() - 18,
    new Date().getMonth(),
    new Date().getDate()
  );

  form!: FormGroup;

  get nights(): number {
    const criteria = this.searchStore.criteria();
    if (!criteria?.checkIn || !criteria?.checkOut) return 1;
    const ms = new Date(criteria.checkOut).getTime() - new Date(criteria.checkIn).getTime();
    return Math.max(1, Math.round(ms / 86400000));
  }

  get totalCost(): number {
    const room = this.searchStore.selectedRoom();
    if (!room) return 0;
    return (room.baseCost + room.taxes) * this.nights;
  }

  ngOnInit(): void {
    if (!this.searchStore.selectedHotel() || !this.searchStore.selectedRoom()) {
      this.router.navigate(['/traveler/search']);
      return;
    }
    this.buildForm();
    // Subscribe to reservation success
    const unsubscribe = setInterval(() => {
      if (this.reservationStore.lastCreated()) {
        clearInterval(unsubscribe);
        this.router.navigate(['/traveler/booking/confirmation']);
      }
    }, 200);
  }

  private buildForm(): void {
    this.form = this.fb.group({
      guest: this.fb.group({
        fullName: ['', [Validators.required, Validators.minLength(3), CustomValidators.onlyLetters()]],
        birthDate: [null, [Validators.required]],
        gender: ['', Validators.required],
        documentType: ['', Validators.required],
        documentNumber: ['', [Validators.required, Validators.minLength(5)]],
        email: ['', [Validators.required, Validators.email]],
        phone: ['', [Validators.required, CustomValidators.colombianPhone()]],
      }),
      emergencyContact: this.fb.group({
        fullName: ['', [Validators.required, Validators.minLength(3)]],
        phone: ['', [Validators.required, CustomValidators.colombianPhone()]],
      }),
    });
  }

  isGuestInvalid(field: string): boolean {
    const ctrl = this.form.get('guest')?.get(field);
    return !!(ctrl?.invalid && ctrl?.touched);
  }

  isContactInvalid(field: string): boolean {
    const ctrl = this.form.get('emergencyContact')?.get(field);
    return !!(ctrl?.invalid && ctrl?.touched);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const hotel = this.searchStore.selectedHotel()!;
    const room = this.searchStore.selectedRoom()!;
    const criteria = this.searchStore.criteria()!;
    const { guest, emergencyContact } = this.form.value;

    // Format birth date
    const birthDate = guest.birthDate instanceof Date
      ? guest.birthDate.toISOString().split('T')[0]
      : guest.birthDate;

    this.reservationStore.createReservation(
      {
        hotelId: hotel.id,
        roomId: room.id,
        checkIn: criteria.checkIn,
        checkOut: criteria.checkOut || criteria.checkIn,
        guest: { ...guest, birthDate },
        emergencyContact,
      },
      hotel,
      room
    );
  }

  goBack(): void {
    this.router.navigate(['/traveler/hotels', this.searchStore.selectedHotel()?.id]);
  }
}
