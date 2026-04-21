import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css'
})
export class CartComponent implements OnInit {
  cart: any[] = [];
  cartTotal: number = 0;
  username: string = '';
  toastMessage: string = '';
  showToast: boolean = false;
  toastType: string = 'success';

  // Checkout form
  showCheckout: boolean = false;
  address: string = '';
  phone: string = '';
  email: string = '';

  constructor(
    private cartService: CartService,
    private orderService: OrderService,
    private router: Router
  ) {}

  ngOnInit() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    this.username = currentUser.username || '';
    this.loadCart();
  }

  loadCart() {
    this.cartService.getCartItems(this.username).subscribe(res => {
      this.cart = res;
      this.cartTotal = this.cartService.getCartTotal(this.username);
    });
  }

  increaseQty(item: any) {
    const newQty = (item.quantity || 1) + 1;
    const result = this.cartService.updateQuantity(item.productId, this.username, newQty);
    if (result && result.includes('Maximum')) {
      this.displayToast(result, 'error');
    } else {
      this.loadCart();
    }
  }

  decreaseQty(item: any) {
    const currentQty = item.quantity || 1;
    if (currentQty > 1) {
      const newQty = currentQty - 1;
      this.cartService.updateQuantity(item.productId, this.username, newQty);
      this.loadCart();
    }
  }

  removeItem(item: any) {
    this.cartService.removeFromCart(item.productId, this.username);
    this.displayToast('Product removed from cart', 'info');
    this.loadCart();
  }

  getItemTotal(item: any): number {
    return item.productPrice * (1 - (item.discount || 0) / 100) * (item.quantity || 1);
  }

  toggleCheckout() {
    this.showCheckout = !this.showCheckout;
  }

  placeAllOrders() {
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
    let messages: string[] = [];
    this.cart.forEach(item => {
      let order = {
        ...item,
        address: this.address,
        phone: this.phone,
        email: this.email
      };
      let res = this.orderService.orderNow(order);
      messages.push(res);
    });
    this.cartService.clearCart(this.username);
    this.loadCart();
    this.showCheckout = false;
    this.address = '';
    this.phone = '';
    this.email = '';
    this.displayToast('All orders placed successfully!', 'success');
  }

  continueShopping() {
    this.router.navigateByUrl('/dashboard/products');
  }

  displayToast(message: string, type: string) {
    this.toastMessage = message;
    this.toastType = type;
    this.showToast = true;
    setTimeout(() => this.showToast = false, 2500);
  }
}
