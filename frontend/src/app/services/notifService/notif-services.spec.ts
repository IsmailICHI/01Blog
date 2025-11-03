import { TestBed } from '@angular/core/testing';

import { NotifServices } from './notif-services';

describe('NotifServices', () => {
  let service: NotifServices;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NotifServices);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
