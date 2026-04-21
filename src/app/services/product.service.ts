import { Injectable } from '@angular/core';

export interface Product {
  productId: number;
  productName: string;
  description: string;
  productPrice: number;
  imageUrl: string;
  category: string;
  rating: number;
  inStock: boolean;
  stockQuantity: number;
  discount?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private productsArray: Product[] = [
    { productId: 1, productName: 'Tractor Tire', description: 'Heavy-duty agricultural tractor tire for all terrain farming', productPrice: 12999, imageUrl: 'https://www.addoindiatyres.com/wp-content/uploads/2024/03/AIA-39-IRRIGATION-1024x1024.png', category: 'Tires & Wheels', rating: 4.5, inStock: true, stockQuantity: 15, discount: 10 },
    { productId: 2, productName: 'Engine Oil Filter', description: 'Universal oil filter for farm machinery engines', productPrice: 1250, imageUrl: 'https://www.bproautoparts.com/static-assets/images/singleProduct/en/2023/10/engine-oil-filter.png', category: 'Filters', rating: 4.2, inStock: true, stockQuantity: 15, discount: 0 },
    { productId: 3, productName: 'Hydraulic Pump', description: 'High-pressure hydraulic pump for heavy equipment', productPrice: 24500, imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSid8cQqtdlbiB23tlWGVkluQT8CMJ8ZZIsfw&s', category: 'Engine Parts', rating: 4.8, inStock: true, stockQuantity: 15, discount: 50 },
    { productId: 4, productName: 'Plow Blade', description: 'Steel replacement plow blade for deep tillage', productPrice: 6500, imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSLmhn-qgbt9JGla8qhHOxtQoBDLP0FFFe34Q&s', category: 'Blades & Cutters', rating: 4.0, inStock: true, stockQuantity: 15, discount: 25 },
    { productId: 5, productName: 'Air Filter', description: 'High-performance air filter for tractors and harvesters', productPrice: 850, imageUrl: 'data:image/jpeg;base64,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', category: 'Filters', rating: 4.3, inStock: true, stockQuantity: 15, discount: 0 },
    { productId: 6, productName: 'Drive Belt', description: 'Heavy-duty rubber drive belt for combine harvesters', productPrice: 2200, imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRoylwzR-Bh2wYchzTmocXR_O3iVma6_izmYg&s', category: 'Engine Parts', rating: 4.1, inStock: true, stockQuantity: 15, discount: 15 },
    { productId: 7, productName: 'Rotavator Blade Set', description: 'Set of 12 carbon-steel rotavator blades', productPrice: 3800, imageUrl: 'https://m.media-amazon.com/images/I/41AP7BhiqkL._AC_UF1000,1000_QL80_.jpg', category: 'Blades & Cutters', rating: 4.6, inStock: true, stockQuantity: 15, discount: 10 },
    { productId: 8, productName: 'Steering Column', description: 'Complete steering column assembly for tractors', productPrice: 15800, imageUrl: 'https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcQH9ePO4kn868luX3dS-xpv6YXKjdmPlgdchyCRtzHEYyUtMQ-vVyDcLI0mwR_8ou5yj_LUg4E3z3rDAS1JJaBNDUgvK40GCg', category: 'Steering & Suspension', rating: 4.4, inStock: false, stockQuantity: 15, discount: 0 },
    { productId: 9, productName: 'Battery 12V 100Ah', description: 'Heavy-duty 12V automotive battery for farm vehicles', productPrice: 7500, imageUrl: 'data:image/jpeg;base64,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', category: 'Electrical', rating: 4.7, inStock: true, stockQuantity: 15, discount: 20 },
    { productId: 10, productName: 'Clutch Plate', description: 'Premium friction clutch plate for heavy tractors', productPrice: 4200, imageUrl: 'https://www.mrclutch.com/blog/wp-content/uploads/2022/10/Diagram-to-explain-how-does-a-clutch-work.jpg', category: 'Engine Parts', rating: 4.3, inStock: true, stockQuantity: 15, discount: 0 },
    { productId: 11, productName: 'Front Wheel Rim', description: 'Durable steel wheel rim for agricultural tractors', productPrice: 5600, imageUrl: 'https://5.imimg.com/data5/SELLER/Default/2023/1/NO/EZ/AS/56637667/arjun-tractor-front-wheel-rim.jpeg', category: 'Tires & Wheels', rating: 4.0, inStock: true, stockQuantity: 15, discount: 10 },
    { productId: 12, productName: 'Fuel Injector Nozzle', description: 'Precision fuel injector nozzle for diesel engines', productPrice: 3400, imageUrl: 'https://5.imimg.com/data5/RX/WF/MY-1429084/diesel-injector-500x500.png', category: 'Engine Parts', rating: 4.5, inStock: true, stockQuantity: 15, discount: 0 }
  ];

  constructor() { }

  getProducts() {
    return this.productsArray;
  }

  getProductById(id: any) {
    return this.productsArray.find(p => p.productId == id);
  }

  getCategories(): string[] {
    return [...new Set(this.productsArray.map(p => p.category))];
  }

  searchProducts(term: string): Product[] {
    const lowerTerm = term.toLowerCase();
    return this.productsArray.filter(p =>
      p.productName.toLowerCase().includes(lowerTerm) ||
      p.description.toLowerCase().includes(lowerTerm) ||
      p.category.toLowerCase().includes(lowerTerm)
    );
  }

  addProduct(product: Product): string {
    const maxId = Math.max(...this.productsArray.map(p => p.productId), 0);
    product.productId = maxId + 1;
    this.productsArray.push(product);
    return 'Product added successfully with ID: ' + product.productId;
  }

  updateProduct(updatedProduct: Product): string {
    const index = this.productsArray.findIndex(p => p.productId === updatedProduct.productId);
    if (index > -1) {
      this.productsArray[index] = { ...updatedProduct };
      return 'Product updated successfully';
    }
    return 'Product not found';
  }

  deleteProduct(productId: number): string {
    const index = this.productsArray.findIndex(p => p.productId === productId);
    if (index > -1) {
      this.productsArray.splice(index, 1);
      return 'Product deleted successfully';
    }
    return 'Product not found';
  }

  toggleStock(productId: number): string {
    const product = this.productsArray.find(p => p.productId === productId);
    if (product) {
      product.inStock = !product.inStock;
      if (product.inStock && product.stockQuantity === 0) {
        product.stockQuantity = 1;
      }
      if (!product.inStock) {
        product.stockQuantity = 0;
      }
      return product.inStock ? 'Product marked as In Stock' : 'Product marked as Out of Stock';
    }
    return 'Product not found';
  }

  increaseStock(productId: number): string {
    const product = this.productsArray.find(p => p.productId === productId);
    if (product) {
      product.stockQuantity++;
      product.inStock = true;
      return `Stock increased to ${product.stockQuantity}`;
    }
    return 'Product not found';
  }

  decreaseStock(productId: number): string {
    const product = this.productsArray.find(p => p.productId === productId);
    if (product) {
      if (product.stockQuantity > 0) {
        product.stockQuantity--;
      }
      product.inStock = product.stockQuantity > 0;
      if (product.stockQuantity === 0) {
        return 'Stock is now 0 — Product marked as Out of Stock';
      }
      if (product.stockQuantity <= 3) {
        return `Only ${product.stockQuantity} left in stock!`;
      }
      return `Stock decreased to ${product.stockQuantity}`;
    }
    return 'Product not found';
  }

  reduceStock(productId: number, quantity: number): void {
    const product = this.productsArray.find(p => p.productId === productId);
    if (product) {
      product.stockQuantity -= quantity;
      if (product.stockQuantity < 0) {
        product.stockQuantity = 0;
      }
      product.inStock = product.stockQuantity > 0;
    }
  }

}
