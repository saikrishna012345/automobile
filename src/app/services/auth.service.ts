import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';

export interface User {
  username: string;
  email: string;
  role: 'admin' | 'user';
}

export interface RegisteredUser extends User {
  password: string;
  createdAt: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private readonly USERS_STORAGE_KEY = 'registeredUsers';

  constructor() {
    this.initializeUsers();
    const user = localStorage.getItem('currentUser');
    if (user) {
      this.currentUserSubject.next(JSON.parse(user));
    }
  }

  /**
   * Initialize users storage with pre-seeded admin user
   */
  private initializeUsers(): void {
    const existingUsers = localStorage.getItem(this.USERS_STORAGE_KEY);
    if (!existingUsers) {
      const defaultUsers: RegisteredUser[] = [
        {
          username: 'admin',
          email: 'admin@autoparts.com',
          password: 'Admin@123',
          role: 'admin',
          createdAt: Date.now()
        }
      ];
      localStorage.setItem(this.USERS_STORAGE_KEY, JSON.stringify(defaultUsers));
    }
  }

  /**
   * Get all registered users from localStorage
   */
  private getAllUsers(): RegisteredUser[] {
    const users = localStorage.getItem(this.USERS_STORAGE_KEY);
    return users ? JSON.parse(users) : [];
  }

  /**
   * Save users to localStorage
   */
  private saveAllUsers(users: RegisteredUser[]): void {
    localStorage.setItem(this.USERS_STORAGE_KEY, JSON.stringify(users));
  }

  /**
   * Get current user value
   */
  get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  /**
   * Check if username is already taken
   */
  isUsernameTaken(username: string): boolean {
    const users = this.getAllUsers();
    return users.some(u => u.username.toLowerCase() === username.toLowerCase());
  }

  /**
   * Get user by username (including password for validation)
   */
  private getUserByUsername(username: string): RegisteredUser | null {
    const users = this.getAllUsers();
    return users.find(u => u.username.toLowerCase() === username.toLowerCase()) || null;
  }

  /**
   * Validate email format
   */
  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Sign up a new user
   */
  signup(username: string, email: string, password: string): Observable<{ success: boolean; message: string }> {
    // Validation
    if (!username || !email || !password) {
      return of({ success: false, message: 'All fields are required' });
    }

    if (username.length < 3) {
      return of({ success: false, message: 'Username must be at least 3 characters' });
    }

    if (this.isUsernameTaken(username)) {
      return of({ success: false, message: 'Username already exists' });
    }

    if (!this.isValidEmail(email)) {
      return of({ success: false, message: 'Invalid email format' });
    }

    const emailExists = this.getAllUsers().some(u => u.email.toLowerCase() === email.toLowerCase());
    if (emailExists) {
      return of({ success: false, message: 'Email already registered' });
    }

    if (password.length < 6) {
      return of({ success: false, message: 'Password must be at least 6 characters' });
    }

    // Create new user
    const newUser: RegisteredUser = {
      username,
      email,
      password,
      role: 'user',
      createdAt: Date.now()
    };

    const users = this.getAllUsers();
    users.push(newUser);
    this.saveAllUsers(users);

    return of({ success: true, message: 'Signup successful! Please log in.' });
  }

  /**
   * Login user
   */
  login(username: string, password: string): { success: boolean; message: string } {
    if (!username || !password) {
      return { success: false, message: 'Username and password are required' };
    }

    const user = this.getUserByUsername(username);

    if (!user || user.password !== password) {
      return { success: false, message: 'Invalid username or password' };
    }

    // Login successful - set current user
    const loggedInUser: User = {
      username: user.username,
      email: user.email,
      role: user.role
    };

    this.currentUserSubject.next(loggedInUser);
    localStorage.setItem('currentUser', JSON.stringify(loggedInUser));

    return { success: true, message: 'Login successful' };
  }

  /**
   * Logout user
   */
  logout(): void {
    this.currentUserSubject.next(null);
    localStorage.removeItem('currentUser');
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return this.currentUserValue !== null;
  }

  /**
   * Debug: Reset database (clear all users and reset to default admin)
   */
  resetDatabase(): void {
    localStorage.removeItem(this.USERS_STORAGE_KEY);
    localStorage.removeItem('currentUser');
    this.initializeUsers();
    this.currentUserSubject.next(null);
    console.log('Database reset to default state');
  }
}
