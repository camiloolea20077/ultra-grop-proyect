import { Component, OnInit, input, output, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { InputNumberModule } from 'primeng/inputnumber';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { MultiSelectModule } from 'primeng/multiselect';
import { Room } from '../../../../core/models';

const ROOM_TYPES = [
  { label: 'Individual', value: 'single' },
  { label: 'Doble', value: 'double' },
  { label: 'Suite', value: 'suite' },
  { label: 'Deluxe', value: 'deluxe' },
  { label: 'Familiar', value: 'family' },
];

const ROOM_LOCATIONS = [
  { label: 'Vista al Mar', value: 'ocean_view' },
  { label: 'Vista al Jardín', value: 'garden_view' },
  { label: 'Vista a la Ciudad', value: 'city_view' },
  { label: 'Vista a la Piscina', value: 'pool_view' },
  { label: 'Vista a la Montaña', value: 'mountain_view' },
];

const AMENITIES_OPTIONS = [
  { label: 'WiFi', value: 'WiFi' },
  { label: 'TV', value: 'TV' },
  { label: 'Minibar', value: 'Minibar' },
  { label: 'Jacuzzi', value: 'Jacuzzi' },
  { label: 'Balcón', value: 'Balcón' },
  { label: 'Caja fuerte', value: 'Caja fuerte' },
  { label: 'Desayuno incluido', value: 'Desayuno incluido' },
  { label: 'Sala de estar', value: 'Sala de estar' },
  { label: 'Cocina equipada', value: 'Cocina equipada' },
  { label: 'Mayordomía', value: 'Mayordomía' },
];

@Component({
  selector: 'app-room-form',
  standalone: true,
  imports: [
    ReactiveFormsModule, InputNumberModule, ButtonModule,
    SelectModule, MultiSelectModule,
  ],
  templateUrl: './room-form.component.html',
})
export class RoomFormComponent implements OnInit {
  room = input<Room | null>(null);
  hotelId = input.required<string>();
  saved = output<{ room: Partial<Room>; isNew: boolean }>();
  cancelled = output<void>();

  private readonly fb = inject(FormBuilder);
  protected readonly roomTypes = ROOM_TYPES;
  protected readonly roomLocations = ROOM_LOCATIONS;
  protected readonly amenitiesOptions = AMENITIES_OPTIONS;

  form!: FormGroup;

  ngOnInit(): void {
    this.buildForm();
    if (this.room()) this.patchForm(this.room()!);
  }

  private buildForm(): void {
    this.form = this.fb.group({
      type: ['', Validators.required],
      location: ['', Validators.required],
      baseCost: [null, [Validators.required, Validators.min(1)]],
      taxes: [null, [Validators.required, Validators.min(0)]],
      capacity: [1, [Validators.required, Validators.min(1)]],
      amenities: [[]],
    });
  }

  private patchForm(room: Room): void {
    this.form.patchValue({
      type: room.type,
      location: room.location,
      baseCost: room.baseCost,
      taxes: room.taxes,
      capacity: room.capacity,
      amenities: room.amenities,
    });
  }

  isInvalid(field: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl?.invalid && ctrl?.touched);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saved.emit({ room: this.form.value, isNew: !this.room() });
  }
}
