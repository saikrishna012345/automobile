import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './verify-email.component.html',
  styleUrl: './verify-email.component.css'
})
export class VerifyEmailComponent implements OnInit {
  token = '';
  error = '';
  success = '';
  loading = false;
  step: 'input' | 'verified' = 'input';

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Check if token is in URL
    this.route.queryParams.subscribe(params => {
      if (params['token']) {
        this.token = params['token'];
        this.verifyEmail();
      }
    });
  }

  /**
   * Verify email with token
   */
  verifyEmail(): void {
    if (!this.token) {
      this.error = 'Please enter the verification token from your email';
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = '';

    this.authService.verifyEmail(this.token).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          this.success = 'Email verified successfully! You can now log in.';
          this.step = 'verified';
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
        console.error('Email verification error:', err);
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
