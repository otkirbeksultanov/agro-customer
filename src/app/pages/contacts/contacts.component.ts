import { Component } from '@angular/core';
import {PageBreadcrumbComponent} from "../../shared/components/page-breadcrumb/page-breadcrumb.component";
import {CommonModule} from "@angular/common";

@Component({
    selector: 'app-contacts',
    imports: [
        PageBreadcrumbComponent,
        CommonModule
    ],
    templateUrl: './contacts.component.html',
    styleUrl: './contacts.component.scss'
})

export class ContactsComponent {

}
