import { provideZoneChangeDetection } from '@angular/core';

/** Since Angular 21, tests run without zone.js unless told otherwise: the site still uses it. */
export default [provideZoneChangeDetection()];
