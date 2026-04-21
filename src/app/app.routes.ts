import { Routes } from '@angular/router';

import { LoginComponent } from './components/login/login.component';
import { SignupComponent } from './components/signup/signup.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { HomeComponent } from './components/home/home.component';
import { ProductsComponent } from './components/products/products.component';
import { DetailsComponent } from './components/details/details.component';
import { CartComponent } from './components/cart/cart.component';
import { OrdersComponent } from './components/orders/orders.component';
import { WishlistComponent } from './components/wishlist/wishlist.component';

import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { AddProductsComponent } from './components/admin/add-products/add-products.component';
import { ViewProductsComponent } from './components/admin/view-products/view-products.component';
import { ManageProductsComponent } from './components/admin/manage-products/manage-products.component';
import { ViewOrdersComponent } from './components/admin/view-orders/view-orders.component';

import { AuthGuard } from './guards/auth.guard';
import { AdminGuard } from './guards/admin.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  { 
    path: 'dashboard', 
    component: DashboardComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'home', component: HomeComponent },
      { path: 'products', component: ProductsComponent },
      { path: 'details/:id', component: DetailsComponent },
      { path: 'cart', component: CartComponent },
      { path: 'orders', component: OrdersComponent },
      { path: 'wishlist', component: WishlistComponent }
    ]
  },
  { 
    path: 'admin-dashboard', 
    component: AdminDashboardComponent,
    canActivate: [AuthGuard, AdminGuard],
    children: [
      { path: '', redirectTo: 'view-products', pathMatch: 'full' },
      { path: 'add-products', component: AddProductsComponent },
      { path: 'view-products', component: ViewProductsComponent },
      { path: 'manage-products', component: ManageProductsComponent },
      { path: 'view-orders', component: ViewOrdersComponent }
    ]
  },
  { path: '**', redirectTo: '/login' }
];
