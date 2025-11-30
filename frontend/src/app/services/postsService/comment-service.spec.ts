import { TestBed } from '@angular/core/testing';

import { Comments } from './comment-service';

describe('CommentService', () => {
  let service: Comments;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Comments);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
