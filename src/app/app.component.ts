import {Component, OnInit} from '@angular/core';
import {RouterModule} from '@angular/router';
import {MainLayoutComponent} from "./core/layouts/main-layout/main-layout.component";

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterModule,
    MainLayoutComponent,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  title = 'Freshmat - маркетплейс для фермеров Казахстана';
}
