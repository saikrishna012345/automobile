import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { EmailService, EmailMessage } from '../../services/email.service';

@Component({
  selector: 'app-email-inbox',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './email-inbox.component.html',
  styleUrl: './email-inbox.component.css'
})
export class EmailInboxComponent implements OnInit {
  emails: EmailMessage[] = [];
  selectedEmail: EmailMessage | null = null;
  filterType: 'all' | 'verification' | 'password_reset' = 'all';

  constructor(
    private emailService: EmailService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.emailService.emails$.subscribe(emails => {
      this.emails = emails;
    });
  }

  /**
   * Get filtered emails based on type
   */
  getFilteredEmails(): EmailMessage[] {
    if (this.filterType === 'all') {
      return this.emails;
    }
    return this.emails.filter(e => e.type === this.filterType);
  }

  /**
   * Select and open email
   */
  selectEmail(email: EmailMessage): void {
    this.selectedEmail = email;
    this.emailService.markAsRead(email.id);
  }

  /**
   * Close email detail view
   */
  closeEmail(): void {
    this.selectedEmail = null;
  }

  /**
   * Delete email
   */
  deleteEmail(id: string): void {
    if (confirm('Delete this email?')) {
      this.emailService.deleteEmail(id);
      if (this.selectedEmail?.id === id) {
        this.selectedEmail = null;
      }
    }
  }

  /**
   * Clear all emails
   */
  clearAllEmails(): void {
    if (confirm('Clear all emails?')) {
      this.emailService.clearAllEmails();
      this.selectedEmail = null;
    }
  }

  /**
   * Extract verification token from email
   */
  getVerificationToken(email: EmailMessage): string | null {
    return email.data?.token || null;
  }

  /**
   * Go to verify email page with token
   */
  goToVerifyEmail(token: string): void {
    this.router.navigate(['/verify-email'], { queryParams: { token } });
  }

  /**
   * Copy token to clipboard
   */
  copyToken(token: string): void {
    navigator.clipboard.writeText(token);
    alert('Token copied to clipboard!');
  }

  /**
   * Get email type badge color
   */
  getEmailTypeColor(type: string): string {
    switch (type) {
      case 'verification': return '#28a745';
      case 'password_reset': return '#ffc107';
      default: return '#6c757d';
    }
  }

  /**
   * Format date
   */
  formatDate(timestamp: number): string {
    return new Date(timestamp).toLocaleString();
  }

  /**
   * Get unread count
   */
  getUnreadCount(): number {
    return this.emails.filter(e => !e.read).length;
  }
}
