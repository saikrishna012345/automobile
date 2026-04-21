import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService, Product } from '../../../services/product.service';

@Component({
  selector: 'app-view-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './view-products.component.html',
  styleUrl: './view-products.component.css'
})
export class ViewProductsComponent implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  categories: string[] = [];
  searchTerm: string = '';
  selectedCategory: string = '';

  constructor(private productService: ProductService) {}

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.products = this.productService.getProducts();
    this.categories = this.productService.getCategories();
    this.applyFilters();
  }

  applyFilters() {
    let results = [...this.products];
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      results = results.filter(p =>
        p.productName.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.productId.toString().includes(term)
      );
    }
    if (this.selectedCategory) {
      results = results.filter(p => p.category === this.selectedCategory);
    }
    this.filteredProducts = results;
  }

  clearFilters() {
    this.searchTerm = '';
    this.selectedCategory = '';
    this.applyFilters();
  }

  getTotalValue(): number {
    return this.products.reduce((sum, p) => sum + p.productPrice * (1 - (p.discount || 0) / 100), 0);
  }

  getInStockCount(): number {
    return this.products.filter(p => p.inStock).length;
  }
}
