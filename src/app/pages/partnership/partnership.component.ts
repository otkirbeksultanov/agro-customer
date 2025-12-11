import { Component } from '@angular/core';
import {ModalComponent} from "../../shared/modal/modal.component";
import {NgForOf} from "@angular/common";
import {RouterLink} from "@angular/router";

@Component({
  selector: 'app-partnership',
  imports: [
    ModalComponent,
    NgForOf,
    RouterLink
  ],
  templateUrl: './partnership.component.html',
  styleUrl: './partnership.component.css'
})
export class PartnershipComponent {

}
