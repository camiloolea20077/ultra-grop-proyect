import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-traveler-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, ButtonModule, ToastModule],
  providers: [MessageService],
  templateUrl: './traveler-layout.component.html',
})
export class TravelerLayoutComponent {}
