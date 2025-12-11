import {Component, inject} from '@angular/core';
import {RouterLink} from "@angular/router";
import {CategoryService} from "../../services/category.service";
import {Observable} from "rxjs";
import {Category} from "../../../models/Category";
import {CategoryListResponse} from "../../../models/CategoryListResponse";
import {AsyncPipe, NgForOf} from "@angular/common";

@Component({
    selector: 'app-footer',
    imports: [
        RouterLink,
        NgForOf,
        AsyncPipe
    ],
    templateUrl: './footer.component.html',
    styleUrl: './footer.component.scss'
})
export class FooterComponent {
    private categoryService = inject(CategoryService);
    protected categories$!: Observable<any>;

    constructor() {
        this.loadCategories();
    }

    loadCategories() {
        this.categories$ = this.categoryService.getTopCategories();
    }
}
