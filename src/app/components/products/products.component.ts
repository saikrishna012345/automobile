import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService, Product } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { WishlistService } from '../../services/wishlist.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css'
})
export class ProductsComponent implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  categories: string[] = [];
  searchTerm: string = '';
  selectedCategory: string = '';
  selectedDiscount: string = '';
  sortBy: string = '';
  toastMessage: string = '';
  toastType: string = 'success';
  showToast: boolean = false;

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private wishlistService: WishlistService,
    private router: Router
  ) {}

  ngOnInit() {
    this.products = this.productService.getProducts();
    this.filteredProducts = [...this.products];
    this.categories = this.productService.getCategories();
  }

  openDetails(pid: any) {
    this.router.navigateByUrl('/dashboard/details/' + pid);
  }

  applyFilters() {
    let results = [...this.products];

    // Search filter
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      results = results.filter(p =>
        p.productName.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term)
      );
    }

    // Category filter
    if (this.selectedCategory) {
      results = results.filter(p => p.category === this.selectedCategory);
    }

    // Discount filter
    if (this.selectedDiscount) {
      const discountThreshold = parseInt(this.selectedDiscount);
      results = results.filter(p => p.discount && p.discount >= discountThreshold);
    }

    // Sort
    const getPrice = (p: Product) => p.productPrice * (1 - (p.discount || 0) / 100);
    if (this.sortBy === 'priceLow') {
      results.sort((a, b) => getPrice(a) - getPrice(b));
    } else if (this.sortBy === 'priceHigh') {
      results.sort((a, b) => getPrice(b) - getPrice(a));
    } else if (this.sortBy === 'name') {
      results.sort((a, b) => a.productName.localeCompare(b.productName));
    } else if (this.sortBy === 'rating') {
      results.sort((a, b) => b.rating - a.rating);
    }

    this.filteredProducts = results;
  }

  clearFilters() {
    this.searchTerm = '';
    this.selectedCategory = '';
    this.selectedDiscount = '';
    this.sortBy = '';
    this.filteredProducts = [...this.products];
  }

  quickAddToCart(product: Product, event: Event) {
    event.stopPropagation();
    if (!product.inStock) return;
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    let username = currentUser.username;
    let item = { ...product, username: username, quantity: 1 };
    let result = this.cartService.addtoCart(item);
    if (result.includes('Cannot add') || result.includes('out of stock')) {
      this.displayToast(result, 'error');
    } else {
      this.displayToast(result, 'success');
    }
  }

  toggleWishlist(product: Product, event: Event) {
    event.stopPropagation();
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    let username = currentUser.username || '';
    if (this.wishlistService.isInWishlist(product.productId, username)) {
      let result = this.wishlistService.removeFromWishlist(product.productId, username);
      this.displayToast(result, 'info');
    } else {
      let item = { ...product, username: username };
      let result = this.wishlistService.addToWishlist(item);
      this.displayToast(result, 'success');
    }
  }

  isInWishlist(productId: number): boolean {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    let username = currentUser.username || '';
    return this.wishlistService.isInWishlist(productId, username);
  }

  displayToast(message: string, type: string) {
    this.toastMessage = message;
    this.toastType = type;
    this.showToast = true;
    setTimeout(() => this.showToast = false, 2500);
  }

  getStars(rating: number): number[] {
    return Array(Math.floor(rating)).fill(0);
  }

  getHalfStar(rating: number): boolean {
    return rating % 1 >= 0.5;
  }
}
