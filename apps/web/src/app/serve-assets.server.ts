import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject, TransferState } from '@angular/core';
import { of } from 'rxjs';
import { pageDataKey } from './page-data';

/** Where each address under /assets comes from, as angular.json copies them. The most specific first. */
const FOLDERS: [address: string, folder: string][] = [
  ['/assets/geo-data/outlines/', 'external/geo-data-outlines'],
  ['/assets/geo-data/', 'external/geo-data'],
  ['/assets/', 'src/assets']
];

/**
 * Pages generated at build time read the site's data from the disk: the shared /assets folder
 * only exists once the site is prepared for hosting (scripts/prepare-hosting.mjs).
 * What they read is written in the page, for the site to start with it (page-data.ts).
 */
export const serveAssets: HttpInterceptorFn = (request, next) => {
  const match = FOLDERS.find(([address]) => request.url.startsWith(address));
  if (!match) return next(request);

  const [address, folder] = match;
  const text = readFileSync(join(process.cwd(), folder, request.url.slice(address.length)), 'utf8');
  const body: unknown = request.responseType === 'json' ? JSON.parse(text) : text;
  inject(TransferState).set(pageDataKey(request.url), body);
  return of(new HttpResponse({ status: 200, url: request.url, body }));
};
