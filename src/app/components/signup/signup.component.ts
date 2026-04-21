import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './signup.component.html',
  styleUrl: './signup.component.css'
})
export class SignupComponent {
  username = '';
  email = '';
  password = '';
  confirmPassword = '';
  error = '';
  success = '';
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  /**
   * Validate form before submitting
   */
  isFormValid(): boolean {
    return this.username !== '' && 
           this.email !== '' && 
           this.password !== '' && 
           this.confirmPassword !== '' &&
           this.password === this.confirmPassword;
  }

  /**
   * Sign up a new user
   */
  signup(): void {
    this.error = '';
    this.success = '';

    if (!this.isFormValid()) {
      if (this.password !== this.confirmPassword) {
        this.error = 'Passwords do not match';
      } else {
        this.error = 'Please fill in all fields';
      }
      return;
    }

    this.loading = true;

    this.authService.signup(this.username, this.email, this.password).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          this.success = 'Signup successful! Redirecting to login...';
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 2000);
        } else {
          this.error = response.message;
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = 'An error occurred during signup. Please try again.';
        console.error('Signup error:', err);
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
