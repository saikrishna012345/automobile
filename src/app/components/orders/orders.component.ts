import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../../services/order.service';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.css'
})
export class OrdersComponent implements OnInit {
  allorders: any[] = [];
  filteredOrders: any[] = [];
  filterStatus: string = '';
  searchTerm: string = '';
  toastMessage: string = '';
  showToast: boolean = false;
  toastType: string = 'success';

  constructor(private orderService: OrderService) {}

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    this.orderService.getOrdersByUsername(currentUser.username).subscribe((e) => {
      this.allorders = e;
      this.applyFilters();
    });
  }

  applyFilters() {
    let results = [...this.allorders];

    if (this.filterStatus) {
      results = results.filter(o => o.status === this.filterStatus);
    }

    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      results = results.filter(o =>
        o.productName.toLowerCase().includes(term) ||
        ('#' + o.orderId).includes(term)
      );
    }

    this.filteredOrders = results;
  }

  cancelOrder(orderId: number) {
    let res = this.orderService.cancelOrder(orderId);
    if (res.includes('Cannot')) {
      this.displayToast(res, 'error');
    } else {
      this.displayToast(res, 'info');
      this.loadOrders();
    }
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'Processing': return 'warning';
      case 'Confirmed': return 'primary';
      case 'Shipped': return 'info';
      case 'Out for Delivery': return 'success';
      case 'Cancelled': return 'danger';
      default: return 'secondary';
    }
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'Processing': return 'bi-hourglass-split';
      case 'Confirmed': return 'bi-check-circle';
      case 'Shipped': return 'bi-truck';
      case 'Out for Delivery': return 'bi-geo-alt';
      case 'Cancelled': return 'bi-x-circle';
      default: return 'bi-circle';
    }
  }

  getProgressWidth(status: string): number {
    switch (status) {
      case 'Processing': return 25;
      case 'Confirmed': return 50;
      case 'Shipped': return 75;
      case 'Out for Delivery': return 100;
      case 'Cancelled': return 0;
      default: return 0;
    }
  }

  getTotalSpent(): number {
    return this.allorders
      .filter(o => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + (o.totalPrice || o.productPrice), 0);
  }

  displayToast(message: string, type: string) {
    this.toastMessage = message;
    this.toastType = type;
    this.showToast = true;
    setTimeout(() => this.showToast = false, 2500);
  }
}
