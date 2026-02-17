import { Routes } from '@angular/router';
import { authGuard } from "./core/guards/auth.guard";
import { partnershipStepGuard } from "./core/guards/partnership-step.guard";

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
  { path: 'privacy-policy', loadComponent: () => import('./pages/privacy-policy/privacy-policy.component').then(m => m.PrivacyPolicyComponent) },
  { path: 'terms-and-conditions', loadComponent: () => import('./pages/terms-and-conditions/terms-and-conditions.component').then(m => m.TermsAndConditionsComponent) },
  { path: 'partnership', loadComponent: () => import('./pages/partnership/partnership.component').then(m => m.PartnershipComponent) },
  { path: 'partnership-form-main', canActivate: [authGuard], loadComponent: () => import('./pages/partnership-step-form/partnership-step-1/partnership-step-1.component').then((m => m.PartnershipStep1Component)) },
  { path: 'partnership-form-legal', canActivate: [authGuard, partnershipStepGuard], data: { step: 2 }, loadComponent: () => import('./pages/partnership-step-form/partnership-step-2/partnership-step-2.component').then((m => m.PartnershipStep2Component)) },
  { path: 'partnership-form-documents', canActivate: [authGuard, partnershipStepGuard], data: { step: 3 }, loadComponent: () => import('./pages/partnership-step-form/partnership-step-3/partnership-step-3.component').then((m => m.PartnershipStep3Component)) },
  { path: 'success', canActivate: [authGuard], loadComponent: () => import('./pages/partnership-step-form/partnership-success/partnership-success.component').then(m => m.PartnershipSuccessComponent) },
  { path: 'blog', loadComponent: () => import('./pages/blog/blog-list/blog-list.component').then(m => m.BlogListComponent) },
  { path: 'blog/:id', loadComponent: () => import('./pages/blog/blog-detail/blog-detail.component').then(m => m.BlogDetailComponent) },
  { path: 'promo/:id', loadComponent: () => import('./pages/promo/promo.component').then(m => m.PromoComponent) },
  { path: 'support', loadComponent: () => import('./pages/support/support.component').then(m => m.SupportComponent) },
  { path: 'support/chat', loadComponent: () => import('./pages/support/support-chat/support-chat.component').then(m => m.SupportChatComponent) },
  { path: 'delivery-logistics', loadComponent: () => import('./pages/delivery-logistics/delivery-logistics.component').then(m => m.DeliveryLogisticsComponent) },
  { path: 'quality-safety', loadComponent: () => import('./pages/quality-safety/quality-safety.component').then(m => m.QualitySafetyComponent) },
  { path: 'seller-verification', loadComponent: () => import('./pages/seller-verification/seller-verification.component').then(m => m.SellerVerificationComponent) }
];
