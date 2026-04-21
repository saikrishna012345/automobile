import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService, Product } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { WishlistService } from '../../services/wishlist.service';

@Component({
  selector: 'app-details',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './details.component.html',
  styleUrl: './details.component.css'
})
export class DetailsComponent implements OnInit {
  product: any;
  result: any;
  address: string = '';
  phone: string = '';
  email: string = '';
  order: any;
  quantity: number = 1;
  toastMessage: string = '';
  showToast: boolean = false;
  toastType: string = 'success';
  activeTab: string = 'description';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private cartService: CartService,
    private orderService: OrderService,
    private wishlistService: WishlistService
  ) {}

  ngOnInit() {
    let id = this.route.snapshot.paramMap.get('id');
    this.product = this.productService.getProductById(id);
  }

  addNow(obj: any) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    let username = currentUser.username;
    let item = { ...obj, username: username, quantity: this.quantity };
    this.result = this.cartService.addtoCart(item);
    if (this.result.includes('Cannot add') || this.result.includes('out of stock')) {
        this.displayToast(this.result, 'error');
    } else {
        this.displayToast(this.result, 'success');
    }
  }

  toggleWishlist() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    let username = currentUser.username || '';
    if (this.isInWishlist()) {
      this.wishlistService.removeFromWishlist(this.product.productId, username);
      this.displayToast('Removed from wishlist', 'info');
    } else {
      let item = { ...this.product, username: username };
      let res = this.wishlistService.addToWishlist(item);
      this.displayToast(res, 'success');
    }
  }

  isInWishlist(): boolean {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    let username = currentUser.username || '';
    return this.wishlistService.isInWishlist(this.product.productId, username);
  }

  placeOrder() {
    if (!this.address || !this.phone || !this.email) {
      this.displayToast('Please fill all shipping details', 'error');
      return;
    }
    if (!/^\d{10}$/.test(this.phone)) {
      this.displayToast('Phone number should be 10 digits', 'error');
      return;
    }
    if (!this.email.endsWith('@gmail.com')) {
      this.displayToast('Email Address should end with @gmail.com', 'error');
      return;
    }
    if (this.quantity > this.product.stockQuantity) {
      this.displayToast(`Cannot order more than ${this.product.stockQuantity} items in stock`, 'error');
      return;
    }
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    this.order = {
      ...this.product,
      username: currentUser.username,
      address: this.address,
      phone: this.phone,
      email: this.email,
      quantity: this.quantity
    };
    let res = this.orderService.orderNow(this.order);
    this.displayToast(res, 'success');
    this.address = '';
    this.phone = '';
    this.email = '';
    this.quantity = 1;
  }

  increaseQty() {
    if (this.quantity < this.product.stockQuantity) {
      this.quantity++;
    } else {
      this.displayToast(`Maximum ${this.product.stockQuantity} items available`, 'info');
    }
  }

  decreaseQty() {
    if (this.quantity > 1) this.quantity--;
  }

  getTotalPrice(): number {
    return this.product ? (this.product.productPrice * (1 - (this.product.discount || 0) / 100)) * this.quantity : 0;
  }

  getStars(rating: number): number[] {
    return Array(Math.floor(rating)).fill(0);
  }

  getHalfStar(rating: number): boolean {
    return rating % 1 >= 0.5;
  }

  goBack() {
    this.router.navigateByUrl('/dashboard/products');
  }

  displayToast(message: string, type: string) {
    this.toastMessage = message;
    this.toastType = type;
    this.showToast = true;
    setTimeout(() => this.showToast = false, 3000);
  }
}
