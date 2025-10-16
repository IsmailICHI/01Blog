import { ComponentFixture, TestBed } from '@angular/core/testing';

import { XXX } from './xxx';

describe('XXX', () => {
  let component: XXX;
  let fixture: ComponentFixture<XXX>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [XXX]
    })
    .compileComponents();

    fixture = TestBed.createComponent(XXX);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
