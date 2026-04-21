import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { WishlistService } from '../../services/wishlist.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './wishlist.component.html',
  styleUrl: './wishlist.component.css'
})
export class WishlistComponent implements OnInit {
  wishlist: any[] = [];
  username: string = '';
  toastMessage: string = '';
  showToast: boolean = false;
  toastType: string = 'success';

  constructor(
    private wishlistService: WishlistService,
    private cartService: CartService,
    private router: Router
  ) {}

  ngOnInit() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    this.username = currentUser.username || '';
    this.loadWishlist();
  }

  loadWishlist() {
    this.wishlistService.getWishlistItems(this.username).subscribe(res => {
      this.wishlist = res;
    });
  }

  removeFromWishlist(productId: number) {
    this.wishlistService.removeFromWishlist(productId, this.username);
    this.displayToast('Removed from wishlist', 'info');
    this.loadWishlist();
  }

  moveToCart(item: any) {
    if (!item.inStock) {
      this.displayToast('This item is out of stock and cannot be added to cart', 'error');
      return;
    }
    let cartItem = { ...item, quantity: 1 };
    let result = this.cartService.addtoCart(cartItem);
    this.wishlistService.removeFromWishlist(item.productId, this.username);
    this.displayToast('Moved to cart successfully!', 'success');
    this.loadWishlist();
  }

  moveAllToCart() {
    const inStockItems = this.wishlist.filter(item => item.inStock);
    const outOfStockCount = this.wishlist.length - inStockItems.length;
    inStockItems.forEach(item => {
      let cartItem = { ...item, quantity: 1 };
      this.cartService.addtoCart(cartItem);
      this.wishlistService.removeFromWishlist(item.productId, this.username);
    });
    if (outOfStockCount > 0 && inStockItems.length > 0) {
      this.displayToast(inStockItems.length + ' item(s) moved to cart. ' + outOfStockCount + ' out-of-stock item(s) skipped.', 'info');
    } else if (inStockItems.length > 0) {
      this.displayToast('All items moved to cart!', 'success');
    } else {
      this.displayToast('No in-stock items to move to cart', 'error');
    }
    this.loadWishlist();
  }

  viewProduct(productId: number) {
    this.router.navigateByUrl('/dashboard/details/' + productId);
  }

  browseCatalog() {
    this.router.navigateByUrl('/dashboard/products');
  }

  displayToast(message: string, type: string) {
    this.toastMessage = message;
    this.toastType = type;
    this.showToast = true;
    setTimeout(() => this.showToast = false, 2500);
  }
}
