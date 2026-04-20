import { Injectable } from '@angular/core';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class WishlistService {
  private wishlist: any[] = [];

  constructor() {}

  addToWishlist(obj: any): string {
    const exists = this.wishlist.find(
      p => p.productId === obj.productId && p.username === obj.username
    );
    if (exists) {
      return 'Product is already in your wishlist';
    }
    this.wishlist.push(obj);
    return 'Product added to wishlist successfully';
  }

  getWishlistItems(username: any) {
    return of(this.wishlist.filter(p => p.username === username));
  }

  removeFromWishlist(productId: number, username: string) {
    this.wishlist = this.wishlist.filter(
      p => !(p.productId === productId && p.username === username)
    );
    return 'Product removed from wishlist';
  }

  getWishlistLength(username: any): number {
    return this.wishlist.filter(p => p.username === username).length;
  }

  isInWishlist(productId: number, username: string): boolean {
    return this.wishlist.some(
      p => p.productId === productId && p.username === username
    );
  }
}
