import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * CustomValidators - Reusable validators following SRP.
 * Each function validates one thing only.
 */
export class CustomValidators {
  static minimumAge(minAge: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      const birthDate = new Date(control.value);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      const actualAge =
        monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())
          ? age - 1
          : age;
      return actualAge < minAge ? { minimumAge: { required: minAge, actual: actualAge } } : null;
    };
  }

  static checkOutAfterCheckIn(checkInControlName: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.parent) return null;
      const checkIn = control.parent.get(checkInControlName)?.value;
      if (!checkIn || !control.value) return null;
      return new Date(control.value) > new Date(checkIn)
        ? null
        : { checkOutBeforeCheckIn: true };
    };
  }

  static onlyLetters(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      const regex = /^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ\s]+$/;
      return regex.test(control.value) ? null : { onlyLetters: true };
    };
  }

  static colombianPhone(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      const cleaned = control.value.replace(/\s+/g, '');
      const regex = /^(\+57)?[3][0-9]{9}$/;
      return regex.test(cleaned) ? null : { invalidPhone: true };
    };
  }

  static notPastDate(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const selected = new Date(control.value);
      return selected >= today ? null : { pastDate: true };
    };
  }
}
