import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'traveler/search',
    pathMatch: 'full',
  },
  {
    path: 'admin',
    loadComponent: () =>
      import('./features/admin/admin-layout/admin-layout.component').then(
        (m) => m.AdminLayoutComponent
      ),
    children: [
      {
        path: '',
        redirectTo: 'hotels',
        pathMatch: 'full',
      },
      {
        path: 'hotels',
        loadComponent: () =>
          import('./features/admin/hotels/hotel-list/hotel-list.component').then(
            (m) => m.HotelListComponent
          ),
      },
      {
        path: 'hotels/:hotelId/rooms',
        loadComponent: () =>
          import('./features/admin/rooms/room-list/room-list.component').then(
            (m) => m.RoomListComponent
          ),
      },
      {
        path: 'reservations',
        loadComponent: () =>
          import('./features/admin/reservations/reservation-list/reservation-list.component').then(
            (m) => m.ReservationListComponent
          ),
      },
    ],
  },
  {
    path: 'traveler',
    loadComponent: () =>
      import('./features/traveler/traveler-layout/traveler-layout.component').then(
        (m) => m.TravelerLayoutComponent
      ),
    children: [
      {
        path: '',
        redirectTo: 'search',
        pathMatch: 'full',
      },
      {
        path: 'search',
        loadComponent: () =>
          import('./features/traveler/hotel-search/hotel-search.component').then(
            (m) => m.HotelSearchComponent
          ),
      },
      {
        path: 'hotels/:hotelId',
        loadComponent: () =>
          import('./features/traveler/hotel-detail/hotel-detail.component').then(
            (m) => m.HotelDetailComponent
          ),
      },
      {
        path: 'booking',
        loadComponent: () =>
          import('./features/traveler/booking/booking-form/booking-form.component').then(
            (m) => m.BookingFormComponent
          ),
      },
      {
        path: 'booking/confirmation',
        loadComponent: () =>
          import('./features/traveler/booking/booking-confirmation/booking-confirmation.component').then(
            (m) => m.BookingConfirmationComponent
          ),
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'traveler/search',
  },
];
