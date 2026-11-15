import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApiService } from './api.service';

describe('ApiService', () => {
  let service: ApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ApiService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('unwraps the gateway data envelope', () => {
    service.get<{ name: string }>('/user').subscribe((value) => expect(value.name).toBe('Ada'));
    const request = http.expectOne('/api/v1/user');
    expect(request.request.method).toBe('GET');
    request.flush({ status: 'success', data: { name: 'Ada' } });
  });
});
