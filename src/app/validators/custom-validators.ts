import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export class CustomValidators {
  static email(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }

      const value = control.value as string;
      const hasAt = value.includes('@');
      const hasCom = value.includes('.com');

      if (!hasAt || !hasCom) {
        return { invalidEmail: 'Email must contain @ and .com' };
      }

      return null;
    };
  }

  static alphanumeric(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }

      const value = control.value as string;
      const hasLetter = /[a-zA-Z]/.test(value);
      const hasNumber = /[0-9]/.test(value);

      if (!hasLetter || !hasNumber) {
        return { alphanumeric: 'Must contain both letters and numbers' };
      }

      return null;
    };
  }

  static minLength(min: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }

      const value = control.value as string;
      if (value.length < min) {
        return { minLength: `Minimum ${min} characters required` };
      }

      return null;
    };
  }

  static numeric(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }

      const value = control.value;
      if (isNaN(Number(value))) {
        return { numeric: 'Must be a numeric value' };
      }

      return null;
    };
  }
}
