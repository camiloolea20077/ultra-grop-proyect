import { Component, OnInit, input, output, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { Hotel } from '../../../../core/models';


const CITIES = [
  'Bogotá', 'Medellín', 'Cali', 'Cartagena',
  'Santa Marta', 'Barranquilla', 'Bucaramanga', 'Pereira',
];

@Component({
  selector: 'app-hotel-form',
  standalone: true,
  imports: [
    ReactiveFormsModule, InputTextModule, InputTextModule,
    InputNumberModule, ButtonModule, SelectModule,
  ],
  templateUrl: './hotel-form.component.html',
})
export class HotelFormComponent implements OnInit {
  hotel = input<Hotel | null>(null);
  saved = output<{ hotel: Partial<Hotel>; isNew: boolean }>();
  cancelled = output<void>();

  private readonly fb = inject(FormBuilder);
  protected readonly cities = CITIES;

  form!: FormGroup;

  ngOnInit(): void {
    this.buildForm();
    if (this.hotel()) this.patchForm(this.hotel()!);
  }

  private buildForm(): void {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      city: ['', Validators.required],
      address: ['', Validators.required],
      description: ['', [Validators.required, Validators.minLength(10)]],
      stars: [3, [Validators.required, Validators.min(1), Validators.max(5)]],
      imageUrl: [''],
    });
  }

  private patchForm(hotel: Hotel): void {
    this.form.patchValue({
      name: hotel.name,
      city: hotel.city,
      address: hotel.address,
      description: hotel.description,
      stars: hotel.stars,
      imageUrl: hotel.imageUrl ?? '',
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
    this.saved.emit({ hotel: this.form.value, isNew: !this.hotel() });
  }
}
