import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject, makeStateKey, StateKey, TransferState } from '@angular/core';
import { of } from 'rxjs';
import { tap } from 'rxjs/operators';

/** Where the content of a file is kept in the page, by its address. */
export function pageDataKey(address: string): StateKey<unknown> {
  return makeStateKey<unknown>(address);
}

/**
 * Keeps each file read, at build time as in the browser. Angular writes those of the build in the page: when
 * the site starts, it draws the page again at once, instead of emptying it until the same files are loaded.
 * In the browser, a file is then loaded once per visit: the data of the site never change meanwhile.
 */
export const readPageData: HttpInterceptorFn = (request, next) => {
  const pageData = inject(TransferState);
  const key = pageDataKey(request.url);
  if (pageData.hasKey(key)) return of(new HttpResponse({ status: 200, url: request.url, body: pageData.get(key, null) }));

  return next(request).pipe(tap(event => {
    if (event instanceof HttpResponse) pageData.set(key, event.body);
  }));
};
