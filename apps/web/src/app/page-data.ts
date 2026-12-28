import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject, makeStateKey, StateKey, TransferState } from '@angular/core';
import { of } from 'rxjs';
import { tap } from 'rxjs/operators';

/** Where the content of a file is kept in the page, by its address. */
export function pageDataKey(address: string): StateKey<unknown> {
  return makeStateKey<unknown>(address);
}

/**
 * The files read to generate a page are written in it (serve-assets.server.ts): when the site starts, it draws
 * the page again at once, instead of emptying it until the same files are loaded. The files loaded later are
 * kept as well: the data of the site never change during a visit.
 */
export const readPageData: HttpInterceptorFn = (request, next) => {
  const pageData = inject(TransferState);
  const key = pageDataKey(request.url);
  if (pageData.hasKey(key)) return of(new HttpResponse({ status: 200, url: request.url, body: pageData.get(key, null) }));

  return next(request).pipe(tap(event => {
    if (event instanceof HttpResponse) pageData.set(key, event.body);
  }));
};
