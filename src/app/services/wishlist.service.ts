import { Injectable } from '@angular/core';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class WishlistService {
  private wishlist: any[] = [];
  private readonly WISHLIST_STORAGE_KEY = 'userWishlist';

  constructor() {
    this.loadWishlistFromStorage();
  }

  /**
   * Load wishlist from localStorage
   */
  private loadWishlistFromStorage(): void {
    const stored = localStorage.getItem(this.WISHLIST_STORAGE_KEY);
    this.wishlist = stored ? JSON.parse(stored) : [];
  }

  /**
   * Save wishlist to localStorage
   */
  private saveWishlistToStorage(): void {
    localStorage.setItem(this.WISHLIST_STORAGE_KEY, JSON.stringify(this.wishlist));
  }

  addToWishlist(obj: any): string {
    const exists = this.wishlist.find(
      p => p.productId === obj.productId && p.username === obj.username
    );
    if (exists) {
      return 'Product is already in your wishlist';
    }
    this.wishlist.push(obj);
    this.saveWishlistToStorage();
    return 'Product added to wishlist successfully';
  }

  getWishlistItems(username: any) {
    return of(this.wishlist.filter(p => p.username === username));
  }

  removeFromWishlist(productId: number, username: string) {
    this.wishlist = this.wishlist.filter(
      p => !(p.productId === productId && p.username === username)
    );
    this.saveWishlistToStorage();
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
