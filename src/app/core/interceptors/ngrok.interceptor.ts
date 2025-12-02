import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../../environments/environment.prod';

export const ngrokInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.url.startsWith(environment.API_URL) || req.url.startsWith(environment.AUTH_URL)) {
    const url = req.url.includes('?')
        ? `${req.url}&ngrok-skip-browser-warning`
        : `${req.url}?ngrok-skip-browser-warning`;

    const clonedReq = req.clone({ url });
    return next(clonedReq);
  }

  return next(req);
};
