import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgFor, NgIf } from '@angular/common';

export interface BreadcrumbLink {
  label: string;
  url?: string;
  icon?: string;
}

@Component({
  selector: 'app-page-breadcrumb',
  standalone: true,
  imports: [RouterLink, NgFor, NgIf],
  templateUrl: './page-breadcrumb.component.html',
  styleUrl: './page-breadcrumb.component.css'
})
export class PageBreadcrumbComponent {
  @Input() title: string = '';
  @Input() links: BreadcrumbLink[] = [];
  @Input() bgImage: string = 'assets/images/breadcrumb_bg.jpg';
}
