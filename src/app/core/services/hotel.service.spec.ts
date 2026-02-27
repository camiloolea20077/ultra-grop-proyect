import { TestBed } from '@angular/core/testing';
import { HotelService } from './hotel.service';
import { CreateHotelDto } from '../models/hotel.model';

describe('HotelService', () => {
  let service: HotelService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(HotelService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getAll()', () => {
    it('should return all hotels from mock data', (done) => {
      service.getAll().subscribe((hotels) => {
        expect(hotels.length).toBeGreaterThan(0);
        done();
      });
    });

    it('should return hotels with required properties', (done) => {
      service.getAll().subscribe((hotels) => {
        hotels.forEach((hotel) => {
          expect(hotel.id).toBeTruthy();
          expect(hotel.name).toBeTruthy();
          expect(hotel.city).toBeTruthy();
          expect(hotel.address).toBeTruthy();
          expect(typeof hotel.enabled).toBe('boolean');
          expect(typeof hotel.stars).toBe('number');
        });
        done();
      });
    });
  });

  describe('getById()', () => {
    it('should return a specific hotel by id', (done) => {
      service.getById('h1').subscribe((hotel) => {
        expect(hotel.id).toBe('h1');
        expect(hotel.name).toBeTruthy();
        done();
      });
    });

    it('should throw error for non-existent hotel id', (done) => {
      service.getById('non-existent').subscribe({
        error: (err) => {
          expect(err.message).toContain('not found');
          done();
        },
      });
    });
  });

  describe('create()', () => {
    it('should create a new hotel and add it to the list', (done) => {
      const dto: CreateHotelDto = {
        name: 'Test Hotel',
        city: 'Bogotá',
        address: 'Cra. 1 #1-1',
        description: 'A test hotel for unit testing purposes',
        stars: 4,
        imageUrl: '',
      };

      service.getAll().subscribe((before) => {
        const countBefore = before.length;
        service.create(dto).subscribe((created) => {
          expect(created.id).toBeTruthy();
          expect(created.name).toBe(dto.name);
          expect(created.enabled).toBe(true);
          expect(created.createdAt).toBeTruthy();

          service.getAll().subscribe((after) => {
            expect(after.length).toBe(countBefore + 1);
            done();
          });
        });
      });
    });
  });

  describe('update()', () => {
    it('should update an existing hotel', (done) => {
      service.update('h1', { name: 'Updated Hotel Name' }).subscribe((updated) => {
        expect(updated.id).toBe('h1');
        expect(updated.name).toBe('Updated Hotel Name');
        done();
      });
    });

    it('should throw error when updating non-existent hotel', (done) => {
      service.update('non-existent', { name: 'Test' }).subscribe({
        error: (err) => {
          expect(err.message).toContain('not found');
          done();
        },
      });
    });
  });

  describe('toggleStatus()', () => {
    it('should toggle hotel enabled status', (done) => {
      service.getById('h1').subscribe((before) => {
        const initialStatus = before.enabled;
        service.toggleStatus('h1').subscribe((toggled) => {
          expect(toggled.enabled).toBe(!initialStatus);
          done();
        });
      });
    });
  });

  describe('getByCity()', () => {
    it('should return only enabled hotels in the specified city', (done) => {
      service.getByCity('Bogotá').subscribe((hotels) => {
        hotels.forEach((hotel) => {
          expect(hotel.enabled).toBe(true);
          expect(hotel.city.toLowerCase()).toContain('bogotá');
        });
        done();
      });
    });

    it('should return empty array for city with no hotels', (done) => {
      service.getByCity('Ciudad Inexistente').subscribe((hotels) => {
        expect(hotels.length).toBe(0);
        done();
      });
    });
  });
});
