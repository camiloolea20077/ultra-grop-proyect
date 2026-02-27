import { TestBed } from '@angular/core/testing';
import { ReservationService } from './reservation.service';

describe('ReservationService', () => {
  let service: ReservationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ReservationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('calculateNights()', () => {
    it('should return 1 for same-day check-in and check-out', () => {
      const nights = service.calculateNights('2025-07-15', '2025-07-15');
      expect(nights).toBe(1);
    });

    it('should calculate correct nights between two dates', () => {
      const nights = service.calculateNights('2025-07-15', '2025-07-20');
      expect(nights).toBe(5);
    });

    it('should return 1 when check-out is before check-in (guard)', () => {
      const nights = service.calculateNights('2025-07-20', '2025-07-15');
      expect(nights).toBe(1);
    });
  });

  describe('calculateTotalCost()', () => {
    it('should multiply total nightly rate by number of nights', () => {
      const total = service.calculateTotalCost(200000, 38000, 3);
      expect(total).toBe((200000 + 38000) * 3);
      expect(total).toBe(714000);
    });

    it('should return zero when nights is zero', () => {
      const total = service.calculateTotalCost(200000, 38000, 0);
      expect(total).toBe(0);
    });
  });

  describe('getAll()', () => {
    it('should return initial reservations from mock', (done) => {
      service.getAll().subscribe((reservations) => {
        expect(reservations.length).toBeGreaterThan(0);
        done();
      });
    });
  });

  describe('create()', () => {
    it('should create reservation with confirmed status', (done) => {
      const dto = {
        hotelId: 'h1',
        roomId: 'r1',
        checkIn: '2025-08-01',
        checkOut: '2025-08-05',
        guest: {
          fullName: 'Test User',
          birthDate: '1990-01-01',
          gender: 'male' as const,
          documentType: 'CC' as const,
          documentNumber: '12345678',
          email: 'test@test.com',
          phone: '+57 300 000 0000',
        },
        emergencyContact: {
          fullName: 'Emergency Contact',
          phone: '+57 311 000 0000',
        },
      };

      service.create(dto, 950000, 'Grand Palace Hotel', 'Individual').subscribe((res) => {
        expect(res.id).toBeTruthy();
        expect(res.status).toBe('confirmed');
        expect(res.hotelName).toBe('Grand Palace Hotel');
        expect(res.roomType).toBe('Individual');
        expect(res.totalCost).toBe(950000);
        expect(res.createdAt).toBeTruthy();
        done();
      });
    });
  });
});
