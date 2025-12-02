import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.prod';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly API_URL = environment.API_URL;
  private readonly AUTH_URL = environment.AUTH_URL;

  constructor(private http: HttpClient) {}

  private buildUrl(endpoint: string, isAuth = false) {
    return `${isAuth ? this.AUTH_URL : this.API_URL}/${endpoint}`;
  }

  get<T>(endpoint: string, params?: any): Observable<T> {
    return this.http.get<T>(this.buildUrl(endpoint), { params });
  }

  getFile(endpoint: string): Observable<Blob> {
    return this.http.get(this.buildUrl(endpoint), { responseType: 'blob' });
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

  public auth = {
    post: <T>(endpoint: string, body?: any): Observable<T> => {
      return this.http.post<T>(`${this.AUTH_URL}/${endpoint}`, body);
    },
    get: <T>(endpoint: string): Observable<T> => {
      return this.http.get<T>(`${this.AUTH_URL}/${endpoint}`);
    }
  };
}
