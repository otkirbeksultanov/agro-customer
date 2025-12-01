import { Injectable } from '@angular/core';
import {ApiService} from "./api.service";
import {CategoryListResponse} from "../../models/CategoryListResponse";

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  constructor(private api: ApiService) {
  }

  getCategoryList() {
    return this.api.get<CategoryListResponse[]>('categories');
  }

  getCategoryTree() {
    return this.api.get('categories/tree');
  }
}
