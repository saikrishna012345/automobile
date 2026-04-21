import { Injectable } from '@angular/core';
import { of } from 'rxjs';
import { ProductService } from './product.service';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private order: any[] = [];
  private orderIdCounter = 1000;

  constructor(private productService: ProductService) {}

  orderNow(obj: any) {
    const orderItem = {
      ...obj,
      orderId: ++this.orderIdCounter,
      orderDate: new Date().toLocaleDateString('en-IN', {
        year: 'numeric', month: 'short', day: 'numeric'
      }),
      status: 'Processing',
      quantity: obj.quantity || 1,
      totalPrice: (obj.productPrice * (1 - (obj.discount || 0) / 100)) * (obj.quantity || 1)
    };
    this.order.push(orderItem);
    this.productService.reduceStock(obj.productId, orderItem.quantity);
    return 'Order placed successfully! Order ID: #' + orderItem.orderId;
  }

  getOrdersByUsername(str: any) {
    return of(this.order.filter(obj => obj.username == str));
  }

  cancelOrder(orderId: number) {
    const idx = this.order.findIndex(o => o.orderId === orderId);
    if (idx > -1) {
      if (this.order[idx].status === 'Out for Delivery') {
        return 'Cannot cancel order - it is out for delivery';
      }
      this.order[idx].status = 'Cancelled';
      return 'Order cancelled successfully';
    }
    return 'Order not found';
  }

  getAllOrders() {
    return of(this.order);
  }
}
