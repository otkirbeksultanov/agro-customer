import { Component } from '@angular/core';
import { RouterLink } from "@angular/router";
import { PageBreadcrumbComponent } from "../../shared/components/page-breadcrumb/page-breadcrumb.component";

@Component({
  selector: 'app-privacy-policy',
  standalone: true,
  imports: [
    PageBreadcrumbComponent
  ],
  templateUrl: './privacy-policy.component.html',
  styleUrl: './privacy-policy.component.css'
})
export class PrivacyPolicyComponent {

}
