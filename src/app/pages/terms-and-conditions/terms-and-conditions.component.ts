import { Component } from '@angular/core';
import { RouterLink } from "@angular/router";
import { PageBreadcrumbComponent } from "../../shared/components/page-breadcrumb/page-breadcrumb.component";

@Component({
  selector: 'app-terms-and-conditions',
  standalone: true,
  imports: [
    PageBreadcrumbComponent
  ],
  templateUrl: './terms-and-conditions.component.html',
  styleUrl: './terms-and-conditions.component.css'
})
export class TermsAndConditionsComponent {

}
