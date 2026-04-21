import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';

export interface EmailMessage {
  id: string;
  to: string;
  subject: string;
  body: string;
  htmlBody: string;
  type: 'verification' | 'password_reset' | 'notification';
  data: { [key: string]: any };
  sentAt: number;
  read: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class EmailService {
  private emailsSubject = new BehaviorSubject<EmailMessage[]>([]);
  public emails$ = this.emailsSubject.asObservable();
  private readonly EMAILS_STORAGE_KEY = 'simulatedEmails';
  private emailIdCounter = 1;

  constructor() {
    this.loadEmails();
  }

  /**
   * Load emails from localStorage
   */
  private loadEmails(): void {
    const emails = localStorage.getItem(this.EMAILS_STORAGE_KEY);
    if (emails) {
      this.emailsSubject.next(JSON.parse(emails));
    }
  }

  /**
   * Save emails to localStorage
   */
  private saveEmails(emails: EmailMessage[]): void {
    localStorage.setItem(this.EMAILS_STORAGE_KEY, JSON.stringify(emails));
    this.emailsSubject.next(emails);
  }

  /**
   * Send verification email
   */
  sendVerificationEmail(to: string, token: string): Observable<{ success: boolean }> {
    const emails = this.emailsSubject.value;
    
    const verificationLink = `${window.location.origin}/verify-email?token=${token}`;
    
    const email: EmailMessage = {
      id: `email_${this.emailIdCounter++}`,
      to,
      subject: 'Verify Your Email Address',
      type: 'verification',
      body: `Click the link below to verify your email address:\n\n${verificationLink}\n\nOr enter this token: ${token}`,
      htmlBody: `
        <h2>Verify Your Email Address</h2>
        <p>Welcome! Please verify your email address to activate your account.</p>
        <p>
          <a href="${verificationLink}" style="display: inline-block; padding: 10px 20px; background-color: #28a745; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">
            Verify Email
          </a>
        </p>
        <p>Or copy this token: <code>${token}</code></p>
        <p>Link expires in 24 hours.</p>
      `,
      data: { token, email: to },
      sentAt: Date.now(),
      read: false
    };

    emails.push(email);
    this.saveEmails(emails);
    
    console.log(`📧 Verification email sent to: ${to}`);
    console.log(`🔗 Verification link: ${verificationLink}`);
    console.log(`🔑 Token: ${token}`);

    return of({ success: true });
  }

  /**
   * Send password reset email
   */
  sendPasswordResetEmail(to: string, token: string): Observable<{ success: boolean }> {
    const emails = this.emailsSubject.value;
    
    const resetLink = `${window.location.origin}/forgot-password?token=${token}&email=${to}`;
    
    const email: EmailMessage = {
      id: `email_${this.emailIdCounter++}`,
      to,
      subject: 'Reset Your Password',
      type: 'password_reset',
      body: `Click the link below to reset your password:\n\n${resetLink}\n\nOr enter this token: ${token}`,
      htmlBody: `
        <h2>Reset Your Password</h2>
        <p>We received a request to reset your password.</p>
        <p>
          <a href="${resetLink}" style="display: inline-block; padding: 10px 20px; background-color: #28a745; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">
            Reset Password
          </a>
        </p>
        <p>Or copy this token: <code>${token}</code></p>
        <p>Link expires in 1 hour.</p>
        <p>If you didn't request this, please ignore this email.</p>
      `,
      data: { token, email: to },
      sentAt: Date.now(),
      read: false
    };

    emails.push(email);
    this.saveEmails(emails);
    
    console.log(`📧 Password reset email sent to: ${to}`);
    console.log(`🔗 Reset link: ${resetLink}`);
    console.log(`🔑 Token: ${token}`);

    return of({ success: true });
  }

  /**
   * Get all emails
   */
  getAllEmails(): EmailMessage[] {
    return this.emailsSubject.value;
  }

  /**
   * Get emails for specific recipient
   */
  getEmailsForRecipient(email: string): EmailMessage[] {
    return this.emailsSubject.value.filter(e => e.to === email);
  }

  /**
   * Get single email by ID
   */
  getEmailById(id: string): EmailMessage | undefined {
    return this.emailsSubject.value.find(e => e.id === id);
  }

  /**
   * Mark email as read
   */
  markAsRead(id: string): void {
    const emails = this.emailsSubject.value;
    const email = emails.find(e => e.id === id);
    if (email) {
      email.read = true;
      this.saveEmails(emails);
    }
  }

  /**
   * Delete email
   */
  deleteEmail(id: string): void {
    const emails = this.emailsSubject.value.filter(e => e.id !== id);
    this.saveEmails(emails);
  }

  /**
   * Clear all emails
   */
  clearAllEmails(): void {
    localStorage.removeItem(this.EMAILS_STORAGE_KEY);
    this.emailsSubject.next([]);
  }

  /**
   * Get unread count
   */
  getUnreadCount(): number {
    return this.emailsSubject.value.filter(e => !e.read).length;
  }
}
