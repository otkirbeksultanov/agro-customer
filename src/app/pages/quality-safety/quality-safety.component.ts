import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageBreadcrumbComponent } from "../../shared/components/page-breadcrumb/page-breadcrumb.component";

@Component({
  selector: 'app-quality-safety',
  standalone: true,
  imports: [CommonModule, PageBreadcrumbComponent],
  templateUrl: './quality-safety.component.html',
  styleUrl: './quality-safety.component.scss'
})
export class QualitySafetyComponent { }
