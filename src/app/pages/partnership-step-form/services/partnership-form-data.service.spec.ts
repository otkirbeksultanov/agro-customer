import { TestBed } from '@angular/core/testing';

import { PartnershipFormDataService } from './partnership-form-data.service';

describe('PartnershipFormDataService', () => {
  let service: PartnershipFormDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PartnershipFormDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
