import { TestBed } from '@angular/core/testing';
import { CanActivateFn } from '@angular/router';

import { partnershipStepGuard } from './partnership-step.guard';

describe('partnershipStepGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => partnershipStepGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
