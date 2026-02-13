import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageBreadcrumbComponent } from "../../shared/components/page-breadcrumb/page-breadcrumb.component";

@Component({
  selector: 'app-seller-verification',
  standalone: true,
  imports: [CommonModule, PageBreadcrumbComponent],
  templateUrl: './seller-verification.component.html',
  styleUrl: './seller-verification.component.scss'
})
export class SellerVerificationComponent { }
