import { Component, DoCheck } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { OrderService } from '../../services/order.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements DoCheck {
  totalProducts: number = 0;
  totalOrders: number = 0;
  outOfStock: number = 0;
  sidebarOpen: boolean = false;

  constructor(
    private router: Router,
    private productService: ProductService,
    private orderService: OrderService
  ) {}

  ngDoCheck() {
    const products = this.productService.getProducts();
    this.totalProducts = products.length;
    this.outOfStock = products.filter(p => !p.inStock).length;
    this.orderService.getAllOrders().subscribe(orders => {
      this.totalOrders = orders.length;
    });
  }

  toggleSidebar() { this.sidebarOpen = !this.sidebarOpen; }
  closeSidebar()  { this.sidebarOpen = false; }

  logout() {
    localStorage.removeItem('adminLoggedin');
    this.closeSidebar();
    this.router.navigateByUrl('/login');
  }
}
