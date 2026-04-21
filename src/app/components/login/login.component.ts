import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  username = '';
  password = '';
  error = '';
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  login(): void {
    this.error = '';

    if (!this.username || !this.password) {
      this.error = 'Username and password are required';
      return;
    }

    this.loading = true;

    // Simulate async login (in real app would be HTTP call)
    setTimeout(() => {
      const result = this.authService.login(this.username, this.password);
      this.loading = false;

      if (result.success) {
        const user = this.authService.currentUserValue;
        if (user?.role === 'admin') {
          this.router.navigate(['/admin-dashboard']);
        } else {
          this.router.navigate(['/dashboard/home']);
        }
      } else {
        this.error = result.message;
      }
    }, 500);
  }

  navigateToSignup(): void {
    this.router.navigate(['/signup']);
  }
}
