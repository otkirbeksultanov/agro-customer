import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PartnershipStep2Component } from './partnership-step-2.component';

describe('PartnershipStep2Component', () => {
  let component: PartnershipStep2Component;
  let fixture: ComponentFixture<PartnershipStep2Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PartnershipStep2Component]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PartnershipStep2Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
