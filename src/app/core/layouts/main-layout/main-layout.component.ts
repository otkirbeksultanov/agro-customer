import { Component } from '@angular/core';
import { RouterOutlet } from "@angular/router";
import { HeaderComponent } from "../../components/header/header.component";
import { UtilityBarComponent } from "../../components/utility-bar/utility-bar.component";
import { NavComponent } from "../../components/nav/nav.component";
import { FooterComponent } from "../../components/footer/footer.component";

import { ToastNotificationComponent } from "../../../shared/components/toast-notification/toast-notification.component";
import { SupportFloatingButtonComponent } from "../../../shared/components/support-floating-button/support-floating-button.component";

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    HeaderComponent,
    UtilityBarComponent,
    NavComponent,
    FooterComponent,
    ToastNotificationComponent,
    SupportFloatingButtonComponent
  ],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss'
})
export class MainLayoutComponent {

}
