import { FormControl } from '@angular/forms';
import { CustomValidators } from './custom.validators';

describe('CustomValidators', () => {
  describe('minimumAge()', () => {
    it('should return null for age above minimum', () => {
      const control = new FormControl('1990-01-01');
      const validator = CustomValidators.minimumAge(18);
      expect(validator(control)).toBeNull();
    });

    it('should return error for age below minimum', () => {
      const today = new Date();
      const recentBirth = `${today.getFullYear() - 10}-01-01`;
      const control = new FormControl(recentBirth);
      const validator = CustomValidators.minimumAge(18);
      const result = validator(control);
      expect(result).toBeTruthy();
      expect(result?.['minimumAge']).toBeTruthy();
    });

    it('should return null when control value is empty', () => {
      const control = new FormControl('');
      const validator = CustomValidators.minimumAge(18);
      expect(validator(control)).toBeNull();
    });
  });

  describe('onlyLetters()', () => {
    it('should return null for valid name with letters and spaces', () => {
      const control = new FormControl('Carlos Rodríguez Pérez');
      const validator = CustomValidators.onlyLetters();
      expect(validator(control)).toBeNull();
    });

    it('should return error for name with numbers', () => {
      const control = new FormControl('Carlos123');
      const validator = CustomValidators.onlyLetters();
      expect(validator(control)).toEqual({ onlyLetters: true });
    });

    it('should return null when control value is empty', () => {
      const control = new FormControl('');
      const validator = CustomValidators.onlyLetters();
      expect(validator(control)).toBeNull();
    });
  });

  describe('colombianPhone()', () => {
    it('should return null for valid Colombian mobile number', () => {
      const control = new FormControl('+57 310 456 7890');
      const validator = CustomValidators.colombianPhone();
      expect(validator(control)).toBeNull();
    });

    it('should return null for number without country code', () => {
      const control = new FormControl('3104567890');
      const validator = CustomValidators.colombianPhone();
      expect(validator(control)).toBeNull();
    });

    it('should return error for invalid number', () => {
      const control = new FormControl('1234567');
      const validator = CustomValidators.colombianPhone();
      expect(validator(control)).toEqual({ invalidPhone: true });
    });
  });

  describe('notPastDate()', () => {
    it('should return null for today or future date', () => {
      const future = new Date();
      future.setDate(future.getDate() + 10);
      const control = new FormControl(future.toISOString().split('T')[0]);
      const validator = CustomValidators.notPastDate();
      expect(validator(control)).toBeNull();
    });

    it('should return error for past date', () => {
      const control = new FormControl('2020-01-01');
      const validator = CustomValidators.notPastDate();
      expect(validator(control)).toEqual({ pastDate: true });
    });
  });
});
