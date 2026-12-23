// This file is required by karma.conf.js and loads recursively all the .spec and framework files

import 'zone.js/testing';
import { NgModule, provideZoneChangeDetection } from '@angular/core';
import { getTestBed } from '@angular/core/testing';
import {
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting
} from '@angular/platform-browser-dynamic/testing';

/** Since Angular 21, tests run without zone.js unless told otherwise: the site still uses it. */
@NgModule({ providers: [provideZoneChangeDetection()] })
class ZoneChangeDetectionModule { }

// First, initialize the Angular testing environment.
getTestBed().initTestEnvironment(
  [BrowserDynamicTestingModule, ZoneChangeDetectionModule],
  platformBrowserDynamicTesting(),
  { teardown: { destroyAfterEach: true }},
);
