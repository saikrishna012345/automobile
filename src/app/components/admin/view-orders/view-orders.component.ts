import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../../../services/order.service';

@Component({
  selector: 'app-view-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './view-orders.component.html',
  styleUrl: './view-orders.component.css'
})
export class ViewOrdersComponent implements OnInit {
  allOrders: any[] = [];
  filteredOrders: any[] = [];
  searchTerm: string = '';
  filterStatus: string = '';
  toastMessage: string = '';
  showToast: boolean = false;
  toastType: string = 'success';
  statuses: string[] = ['Processing', 'Confirmed', 'Shipped', 'Out for Delivery', 'Cancelled'];

  constructor(private orderService: OrderService) {}

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.orderService.getAllOrders().subscribe(orders => {
      this.allOrders = orders;
      this.applyFilters();
    });
  }

  applyFilters() {
    let results = [...this.allOrders];
    if (this.filterStatus) {
      results = results.filter(o => o.status === this.filterStatus);
    }
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      results = results.filter(o =>
        o.productName.toLowerCase().includes(term) ||
        o.username.toLowerCase().includes(term) ||
        ('#' + o.orderId).includes(term)
      );
    }
    this.filteredOrders = results;
  }

  updateStatus(order: any, newStatus: string) {
    order.status = newStatus;
    this.displayToast('Order #' + order.orderId + ' status updated to ' + newStatus, 'success');
  }

  cancelOrder(orderId: number) {
    const result = this.orderService.cancelOrder(orderId);
    this.displayToast(result, 'info');
    this.loadOrders();
  }

  isStatusDisabled(currentStatus: string, optionStatus: string): boolean {
    const statusOrder = ['Processing', 'Confirmed', 'Shipped', 'Out for Delivery'];
    if (!statusOrder.includes(optionStatus)) return false;
    
    const currentIndex = statusOrder.indexOf(currentStatus);
    const optionIndex = statusOrder.indexOf(optionStatus);

    // Prevent backwards transitions
    if (currentIndex !== -1 && optionIndex < currentIndex) {
      return true;
    }
    
    // Prevent skipping statuses forward
    if (currentIndex !== -1 && optionIndex > currentIndex + 1) {
      return true;
    }
    
    return false;
  }

  getTotalRevenue(): number {
    return this.allOrders
      .filter(o => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + (o.totalPrice || o.productPrice), 0);
  }

  getStatusCount(status: string): number {
    return this.allOrders.filter(o => o.status === status).length;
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

  displayToast(message: string, type: string) {
    this.toastMessage = message;
    this.toastType = type;
    this.showToast = true;
    setTimeout(() => this.showToast = false, 2500);
  }
}
