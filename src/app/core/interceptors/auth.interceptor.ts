import { of, throwError, Observable, from } from 'rxjs';
import { switchMap, catchError } from 'rxjs/operators';
import { inject } from '@angular/core';
import { KeycloakService } from 'keycloak-angular';
import { HttpInterceptorFn } from '@angular/common/http';
import { ToastService } from '../services/toast.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const keycloak = inject(KeycloakService);
    const toastService = inject(ToastService);

    return of(keycloak.isLoggedIn()).pipe(
        switchMap((loggedIn: boolean): Observable<any> => {
            if (!loggedIn) {
                return next(req);
            }

            return from(keycloak.updateToken(20)).pipe(
                switchMap(() => from(keycloak.getToken())),
                switchMap((token: string) => {
                    const authReq = req.clone({
                        setHeaders: { Authorization: `Bearer ${token}` },
                    });
                    return next(authReq);
                }),
                catchError((err) => {
                    if (err.status === 401) {
                        keycloak.login();
                    } else if (err.status === 403) {
                        toastService.error('Ваш аккаунт заблокирован. Пожалуйста, свяжитесь с поддержкой.');
                        setTimeout(() => keycloak.logout(), 3000);
                    }
                    return throwError(() => err);
                })
            );
        })
    );
};
