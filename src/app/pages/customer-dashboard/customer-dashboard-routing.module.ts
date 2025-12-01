import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {ProfileComponent} from "./profile/profile.component";
import {CustomerDashboardComponent} from "./customer-dashboard.component";
import {EditProfileComponent} from "./edit/edit-profile.component";
import {ChooseRoleComponent} from "./choose-role/choose-role.component";
import {OrdersComponent} from "./orders/orders.component";
import {ReviewsComponent} from "./reviews/reviews.component";
import {WishlistComponent} from "./wishlist/wishlist.component";
import {ChangePasswordComponent} from "./change-password/change-password.component";
import {OrderInvoiceComponent} from "./order-invoice/order-invoice.component";

const routes: Routes = [
  {
    path: '',
    component: CustomerDashboardComponent,
    children: [
      {
        path: '',
        component: ProfileComponent,
      },
      {
        path: 'edit',
        component: EditProfileComponent
      },
      {
        path: 'choose-role',
        component: ChooseRoleComponent
      },
      {
        path: 'orders',
        component: OrdersComponent
      },
      {
        path: 'reviews',
        component: ReviewsComponent
      },
      {
        path: 'wishlist',
        component: WishlistComponent
      },
      {
        path: 'change-password',
        component: ChangePasswordComponent
      },
      {
        path: 'orders/:id',
        component: OrderInvoiceComponent
      },
      {
        path: '**',
        redirectTo: '',
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CustomerDashboardRoutingModule {}
