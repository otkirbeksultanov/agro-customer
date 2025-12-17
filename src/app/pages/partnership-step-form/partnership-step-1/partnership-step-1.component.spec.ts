import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PartnershipStep1Component } from './partnership-step-1.component';

describe('PartnershipStep1Component', () => {
  let component: PartnershipStep1Component;
  let fixture: ComponentFixture<PartnershipStep1Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PartnershipStep1Component]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PartnershipStep1Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
