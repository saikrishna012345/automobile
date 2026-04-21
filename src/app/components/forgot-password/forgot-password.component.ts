import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.css'
})
export class ForgotPasswordComponent {
  step: 'request' | 'reset' = 'request';
  email = '';
  resetToken = '';
  newPassword = '';
  confirmPassword = '';
  error = '';
  success = '';
  loading = false;

  // Validation
  passwordError = '';
  confirmPasswordError = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  /**
   * Request password reset
   */
  requestReset(): void {
    this.error = '';
    this.success = '';

    if (!this.email) {
      this.error = 'Please enter your email address';
      return;
    }

    if (!this.authService.isValidEmail(this.email)) {
      this.error = 'Invalid email format';
      return;
    }

    this.loading = true;

    this.authService.requestPasswordReset(this.email).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          this.success = response.message;
          // In a real app, this would redirect after email is sent
          // For demo, show the reset form
          setTimeout(() => {
            this.step = 'reset';
            this.success = '';
          }, 2000);
        } else {
          this.error = response.message;
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = 'An error occurred. Please try again.';
        console.error('Password reset request error:', err);
      }
    });
  }

  /**
   * Validate password strength
   */
  onPasswordChange(): void {
    if (!this.newPassword) {
      this.passwordError = '';
      return;
    }

    const strength = this.authService.checkPasswordStrength(this.newPassword);
    if (strength.score < 3) {
      this.passwordError = `Password is too weak. ${strength.feedback.join(', ')}`;
    } else {
      this.passwordError = '';
    }

    if (this.confirmPassword) {
      this.validateConfirmPassword();
    }
  }

  /**
   * Validate password confirmation
   */
  onConfirmPasswordChange(): void {
    this.validateConfirmPassword();
  }

  /**
   * Helper method to validate confirm password
   */
  private validateConfirmPassword(): void {
    if (!this.confirmPassword) {
      this.confirmPasswordError = '';
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.confirmPasswordError = 'Passwords do not match';
    } else {
      this.confirmPasswordError = '';
    }
  }

  /**
   * Reset password
   */
  resetPassword(): void {
    this.error = '';
    this.success = '';

    if (!this.resetToken) {
      this.error = 'Please enter the reset token from your email';
      return;
    }

    if (!this.newPassword || !this.confirmPassword) {
      this.error = 'Please fill in all password fields';
      return;
    }

    if (this.passwordError || this.confirmPasswordError) {
      this.error = 'Please fix password errors';
      return;
    }

    this.loading = true;

    this.authService.resetPassword(this.email, this.resetToken, this.newPassword).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          this.success = 'Password reset successful! Redirecting to login...';
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 2000);
        } else {
          this.error = response.message;
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = 'An error occurred. Please try again.';
        console.error('Password reset error:', err);
      }
    });
  }

  /**
   * Navigate back to login
   */
  navigateToLogin(): void {
    this.router.navigate(['/login']);
  }
}
