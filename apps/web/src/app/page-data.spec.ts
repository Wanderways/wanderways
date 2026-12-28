import { HttpClient, provideHttpClient, withInterceptors, withXhr } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TransferState } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { pageDataKey, readPageData } from './page-data';

describe('readPageData', () => {
  let http: HttpClient;
  let server: HttpTestingController;
  const read = (address: string) => {
    const answers: unknown[] = [];
    http.get(address).subscribe(answer => answers.push(answer));
    return answers;
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(withXhr(), withInterceptors([readPageData])), provideHttpClientTesting()] });
    http = TestBed.inject(HttpClient);
    server = TestBed.inject(HttpTestingController);
  });

  afterEach(() => server.verify());

  it('should give at once the files written in the page', () => {
    TestBed.inject(TransferState).set(pageDataKey('/assets/maps.json'), ['France']);
    expect(read('/assets/maps.json')).toEqual([['France']]);
  });

  it('should load any other file once', () => {
    const first = read('/assets/maps.json');
    server.expectOne('/assets/maps.json').flush(['Japan']);
    expect(first).toEqual([['Japan']]);
    expect(read('/assets/maps.json')).toEqual([['Japan']]);
  });

  it('should ask again for a file that could not be loaded', () => {
    http.get('/assets/maps.json').subscribe({ error: () => undefined });
    server.expectOne('/assets/maps.json').flush('', { status: 500, statusText: 'Error' });
    read('/assets/maps.json');
    server.expectOne('/assets/maps.json').flush([]);
  });
});
