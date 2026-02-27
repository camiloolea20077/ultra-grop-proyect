import { EmergencyContact, Guest } from './guest.model';

export type ReservationStatus = 'pending' | 'confirmed' | 'cancelled';

export interface Reservation {
  id: string;
  hotelId: string;
  hotelName: string;
  roomId: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  guest: Guest;
  emergencyContact: EmergencyContact;
  totalCost: number;
  status: ReservationStatus;
  createdAt: string;
}

export type CreateReservationDto = Omit<
  Reservation,
  'id' | 'createdAt' | 'status' | 'totalCost' | 'hotelName' | 'roomType'
>;

export const RESERVATION_STATUS_LABELS: Record<ReservationStatus, string> = {
  pending: 'Pendiente',
  confirmed: 'Confirmada',
  cancelled: 'Cancelada',
};

export const RESERVATION_STATUS_SEVERITY: Record<
  ReservationStatus,
  'success' | 'warn' | 'danger' | 'info' | 'secondary'
> = {
  pending: 'warn',
  confirmed: 'success',
  cancelled: 'danger',
};
