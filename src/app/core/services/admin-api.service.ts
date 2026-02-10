import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.prod';

@Injectable({
    providedIn: 'root'
})
export class AdminApiService {
    private readonly ADMIN_API_URL = environment.ADMIN_API_URL;

    constructor(private http: HttpClient) { }

    private buildUrl(endpoint: string) {
        return `${this.ADMIN_API_URL}/${endpoint}`;
    }

    get<T>(endpoint: string, params?: any): Observable<T> {
        return this.http.get<T>(this.buildUrl(endpoint), { params });
    }

    post<T>(endpoint: string, body: any): Observable<T> {
        return this.http.post<T>(this.buildUrl(endpoint), body);
    }

    put<T>(endpoint: string, body: any): Observable<T> {
        return this.http.put<T>(this.buildUrl(endpoint), body);
    }

    patch<T>(endpoint: string, body: any): Observable<T> {
        return this.http.patch<T>(this.buildUrl(endpoint), body);
    }

    delete<T>(endpoint: string, params?: any): Observable<T> {
        return this.http.delete<T>(this.buildUrl(endpoint), { params });
    }
}
