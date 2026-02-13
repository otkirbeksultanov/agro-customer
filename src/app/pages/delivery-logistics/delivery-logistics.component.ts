import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageBreadcrumbComponent } from "../../shared/components/page-breadcrumb/page-breadcrumb.component";

@Component({
  selector: 'app-delivery-logistics',
  standalone: true,
  imports: [CommonModule, PageBreadcrumbComponent],
  templateUrl: './delivery-logistics.component.html',
  styleUrl: './delivery-logistics.component.scss'
})
export class DeliveryLogisticsComponent { }
