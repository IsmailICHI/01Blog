import { TestBed } from '@angular/core/testing';

import { LoginData } from './login-data';

describe('LoginData', () => {
  let service: LoginData;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LoginData);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
