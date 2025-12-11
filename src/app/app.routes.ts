import { Routes } from '@angular/router';
import {authGuard} from "./core/guards/auth.guard";

export const routes: Routes = [
  {
    path: 'profile',
    canActivate: [authGuard],
    loadChildren: () =>
        import('./pages/customer-dashboard/customer-dashboard.module').then(
            (m) => m.CustomerDashboardModule
        ),
  },
  {
    path: 'products',
    loadChildren: () =>
        import('./pages/shop/shop.module').then(
            (m) => m.ShopModule
        ),
  },
  { path: '', loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent) },
  { path: 'about', loadComponent: () => import('./pages/about/about.component').then(m => m.AboutComponent) },
  { path: 'contacts', loadComponent: () => import('./pages/contacts/contacts.component').then(m => m.ContactsComponent) },
  { path: 'cart', canActivate: [authGuard], loadComponent: () => import('./pages/cart/cart.component').then(m => m.CartComponent) },
  { path: 'checkout', canActivate: [authGuard], loadComponent: () => import('./pages/checkout/checkout.component').then(m => m.CheckoutComponent) },
  { path: 'privacy-policy', loadComponent: () => import('./pages/privacy-policy/privacy-policy.component').then(m => m.PrivacyPolicyComponent)},
  { path: 'terms-and-conditions', loadComponent: () => import('./pages/terms-and-conditions/terms-and-conditions.component').then(m => m.TermsAndConditionsComponent) },
  { path: 'partnership', loadComponent: () => import('./pages/partnership/partnership.component').then(m => m.PartnershipComponent) }
];
