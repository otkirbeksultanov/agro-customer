import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import {PartnershipFormDataService} from "../../pages/partnership-step-form/services/partnership-form-data.service";

export const partnershipStepGuard: CanActivateFn = (route) => {

  const formData = inject(PartnershipFormDataService);
  const router = inject(Router);

  const step = route.data?.['step'];

  if (step === 2 && !formData.isStep1Valid()) {
    return router.createUrlTree(['/partnership-form-main']);
  }

  if (step === 3 && !formData.isStep2Valid()) {
    return router.createUrlTree(['/partnership-form-legal']);
  }

  return true;
};
