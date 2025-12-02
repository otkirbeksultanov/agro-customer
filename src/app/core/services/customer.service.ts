import { Injectable } from '@angular/core';
import {BehaviorSubject, Observable, of, shareReplay} from 'rxjs';
import { tap, switchMap } from 'rxjs/operators';
import { ApiService } from './api.service';
import {ChangePasswordRequest} from "../../models/ChangePasswordRequest";

@Injectable({
  providedIn: 'root'
})
export class CustomerService {

  private profileSubject = new BehaviorSubject<any | null>(null);
  profile$ = this.profileSubject.asObservable();

  constructor(private api: ApiService) {}

  loadProfile(): Observable<any> {
    return this.api.get('customer/profile').pipe(
        tap(profile => this.profileSubject.next(profile))
    );
  }

  getProfile(): Observable<any> {
    if (this.profileSubject.value) {
      return of(this.profileSubject.value);
    } else {
      return this.loadProfile().pipe(
          tap(profile => this.profileSubject.next(profile)),
          shareReplay(1)
      );
    }
  }

  updateProfile(data: any): Observable<any> {
    return this.api.put('customer', data).pipe(
        tap(updated => this.profileSubject.next(updated))
    );
  }

  updateAvatar(formData: FormData): Observable<any> {
    return this.api.post('customer/avatar', formData).pipe(
        switchMap(() => this.loadProfile())
    );
  }

  changePassword(data: ChangePasswordRequest): Observable<any> {
    return this.api.post(`customer/change-password`, data);
  }
}
