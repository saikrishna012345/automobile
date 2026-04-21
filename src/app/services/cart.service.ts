import { Injectable } from '@angular/core';
import { of } from 'rxjs';
import { ProductService } from './product.service';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cart: any[] = [];
  private readonly CART_STORAGE_KEY = 'userCart';

  constructor(private productService: ProductService) {
    this.loadCartFromStorage();
  }

  /**
   * Load cart from localStorage
   */
  private loadCartFromStorage(): void {
    const stored = localStorage.getItem(this.CART_STORAGE_KEY);
    this.cart = stored ? JSON.parse(stored) : [];
  }

  /**
   * Save cart to localStorage
   */
  private saveCartToStorage(): void {
    localStorage.setItem(this.CART_STORAGE_KEY, JSON.stringify(this.cart));
  }

  addtoCart(obj: any) {
    const globalProduct = this.productService.getProductById(obj.productId);
    if (!globalProduct || !globalProduct.inStock) {
      return 'Product currently out of stock';
    }

    const existing = this.cart.find(
      p => p.productId === obj.productId && p.username === obj.username
    );

    const currentCartQty = existing ? existing.quantity : 0;
    const qtyToAdd = obj.quantity || 1;

    if (currentCartQty + qtyToAdd > globalProduct.stockQuantity) {
      return `Cannot add. Only ${globalProduct.stockQuantity} items available in stock.`;
    }

    if (existing) {
      existing.quantity += qtyToAdd;
    } else {
      obj.quantity = qtyToAdd;
      this.cart.push(obj);
    }
    
    this.saveCartToStorage();
    return 'Product added to cart successfully';
  }

  getCartItems(username: any) {
    return of(this.cart.filter(p => p.username == username));
  }

  getCartLength(username: any) {
    return this.cart.filter(p => p.username == username).length;
  }

  removeFromCart(productId: number, username: string) {
    this.cart = this.cart.filter(
      p => !(p.productId === productId && p.username === username)
    );
    this.saveCartToStorage();
    return 'Product removed from cart';
  }

  updateQuantity(productId: number, username: string, quantity: number) {
    const globalProduct = this.productService.getProductById(productId);

    const item = this.cart.find(
      p => p.productId === productId && p.username === username
    );
    if (item) {
      if (globalProduct && quantity > globalProduct.stockQuantity) {
        return `Maximum ${globalProduct.stockQuantity} items available in stock.`;
      }
      item.quantity = quantity;
      if (item.quantity <= 0) {
        this.removeFromCart(productId, username);
      } else {
        this.saveCartToStorage();
      }
      return 'Quantity updated';
    }
    return 'Item not found in cart';
  }

  clearCart(username: string) {
    this.cart = this.cart.filter(p => p.username !== username);
    this.saveCartToStorage();
  }

  getCartTotal(username: string): number {
    return this.cart
      .filter(p => p.username === username)
      .reduce((total, item) => total + (item.productPrice * (1 - (item.discount || 0) / 100) * (item.quantity || 1)), 0);
  }
}
