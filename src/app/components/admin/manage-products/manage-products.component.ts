import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService, Product } from '../../../services/product.service';

@Component({
  selector: 'app-manage-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './manage-products.component.html',
  styleUrl: './manage-products.component.css'
})
export class ManageProductsComponent implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  categories: string[] = [];
  searchTerm: string = '';
  editingProduct: Product | null = null;
  editForm: any = {};
  toastMessage: string = '';
  showToast: boolean = false;
  toastType: string = 'success';
  deleteConfirmId: number | null = null;

  constructor(private productService: ProductService) {}

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.products = this.productService.getProducts();
    this.categories = this.productService.getCategories();
    this.applyFilter();
  }

  applyFilter() {
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      this.filteredProducts = this.products.filter(p =>
        p.productName.toLowerCase().includes(term) ||
        p.productId.toString().includes(term)
      );
    } else {
      this.filteredProducts = [...this.products];
    }
  }

  startEdit(product: Product) {
    this.editingProduct = product;
    this.editForm = { ...product };
  }

  cancelEdit() {
    this.editingProduct = null;
    this.editForm = {};
  }

  saveEdit() {
    if (!this.editForm.productName || !this.editForm.productPrice) {
      this.displayToast('Name and Price are required', 'error');
      return;
    }
    this.editForm.productPrice = Number(this.editForm.productPrice);
    this.editForm.rating = Number(this.editForm.rating);
    this.editForm.discount = this.editForm.discount ? Number(this.editForm.discount) : 0;
    const result = this.productService.updateProduct(this.editForm);
    this.displayToast(result, 'success');
    this.editingProduct = null;
    this.editForm = {};
    this.loadProducts();
  }

  confirmDelete(productId: number) {
    this.deleteConfirmId = productId;
  }

  cancelDelete() {
    this.deleteConfirmId = null;
  }

  deleteProduct(productId: number) {
    const result = this.productService.deleteProduct(productId);
    this.displayToast(result, 'success');
    this.deleteConfirmId = null;
    this.loadProducts();
  }

  toggleStock(productId: number) {
    const result = this.productService.toggleStock(productId);
    this.displayToast(result, 'info');
    this.loadProducts();
  }

  increaseStock(productId: number) {
    const result = this.productService.increaseStock(productId);
    this.displayToast(result, 'success');
    this.loadProducts();
  }

  decreaseStock(productId: number) {
    const result = this.productService.decreaseStock(productId);
    const product = this.products.find(p => p.productId === productId);
    if (product && product.stockQuantity === 0) {
      this.displayToast(result, 'error');
    } else if (product && product.stockQuantity <= 3) {
      this.displayToast(result, 'info');
    } else {
      this.displayToast(result, 'success');
    }
    this.loadProducts();
  }

  displayToast(message: string, type: string) {
    this.toastMessage = message;
    this.toastType = type;
    this.showToast = true;
    setTimeout(() => this.showToast = false, 2500);
  }
}
