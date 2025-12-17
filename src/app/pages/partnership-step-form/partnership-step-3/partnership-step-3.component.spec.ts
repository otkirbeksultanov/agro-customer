import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PartnershipStep3Component } from './partnership-step-3.component';

describe('PartnershipStep3Component', () => {
  let component: PartnershipStep3Component;
  let fixture: ComponentFixture<PartnershipStep3Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PartnershipStep3Component]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PartnershipStep3Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
