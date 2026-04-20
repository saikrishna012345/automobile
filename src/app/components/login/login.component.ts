import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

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

  constructor(private router: Router) {}

  login() {
    if (this.username === 'admin' && this.password === 'admin') {
      localStorage.setItem('adminLoggedin', this.username);
      this.router.navigateByUrl('/admin-dashboard');
    } else if (this.username !== 'admin' && this.username !== '' && this.password !== '') {
      localStorage.setItem('userLoggedin', this.username);
      this.router.navigateByUrl('/dashboard/home');
    } else {
      this.error = 'Invalid credentials';
    }
  }
}
