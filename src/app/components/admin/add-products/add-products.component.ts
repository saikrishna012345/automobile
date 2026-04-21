import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { ProductService } from '../../../services/product.service';

@Component({
  selector: 'app-add-products',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-products.component.html',
  styleUrl: './add-products.component.css'
})
export class AddProductsComponent implements OnInit {
  productForm!: FormGroup;
  categories: string[] = [];
  toastMessage: string = '';
  showToast: boolean = false;
  toastType: string = 'success';

  constructor(private productService: ProductService) {}

  ngOnInit() {
    this.categories = this.productService.getCategories();
    this.initForm();
  }

  initForm() {
    this.productForm = new FormGroup({
      productName: new FormControl('', [Validators.required, Validators.minLength(3)]),
      description: new FormControl('', [Validators.required, Validators.minLength(10)]),
      productPrice: new FormControl('', [Validators.required, Validators.min(1)]),
      imageUrl: new FormControl('', [Validators.required]),
      category: new FormControl('', [Validators.required]),
      discount: new FormControl(0, [Validators.min(0), Validators.max(100)]),
      rating: new FormControl(4.0, [Validators.required, Validators.min(0), Validators.max(5)]),
      inStock: new FormControl(true)
    });
  }

  onSubmit() {
    if (this.productForm.valid) {
      const product = {
        ...this.productForm.value,
        productId: 0,
        productPrice: Number(this.productForm.value.productPrice),
        discount: Number(this.productForm.value.discount || 0),
        rating: Number(this.productForm.value.rating)
      };
      const result = this.productService.addProduct(product);
      this.displayToast(result, 'success');
      this.productForm.reset({ discount: 0, rating: 4.0, inStock: true });
    } else {
      this.productForm.markAllAsTouched();
      this.displayToast('Please fill all required fields correctly', 'error');
    }
  }

  displayToast(message: string, type: string) {
    this.toastMessage = message;
    this.toastType = type;
    this.showToast = true;
    setTimeout(() => this.showToast = false, 3000);
  }
}
