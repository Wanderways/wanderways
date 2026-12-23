import { Component, Inject, LOCALE_ID, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { EMPTY, Observable, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';

import { SITE_LANGUAGES, slugIn, translateAddress } from '../../addresses/addresses';
import { MapCatalogService } from '../../services/map-catalog/map-catalog.service';
import { Language } from './language.interface';

@Component({
  selector: 'app-language-selector',
  templateUrl: './language-selector.component.html',
  styleUrls: ['./language-selector.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class LanguageSelectorComponent implements OnInit {

  displayLanguageSelector  = false;
  supportedLanguages : Language[] = [
    {
      displayName:"English",
      localeId:"en-US",
      iso3166:"us"
    },
    {
      displayName:"Français",
      localeId:"fr-FR",
      iso3166:"fr"
    },
    {
      displayName:"Deutsch",
      localeId:"de-DE",
      iso3166:"de"
    },
    {
      displayName:"Español",
      localeId:"es-ES",
      iso3166:"es"
    },
    {
      displayName:"Portuguese",
      localeId:"pt-PT",
      iso3166:"pt"
    },
  ];

  currentLanguage! : Language;
  /** Addresses of the current page in each language, ready once the list is open. */
  links$: Observable<Record<string, string>> = EMPTY;

  constructor(@Inject(LOCALE_ID) public locale: string, private router: Router, private mapCatalogService: MapCatalogService) {}

  ngOnInit(): void {
    this.currentLanguage = this.supportedLanguages.find(e => e.localeId === this.locale)!;
  }

  toggle(): void {
    this.displayLanguageSelector = !this.displayLanguageSelector;
    if (this.displayLanguageSelector) this.links$ = this.linksTo(this.router.url);
  }

  private linksTo(url: string): Observable<Record<string, string>> {
    const slug = slugIn(url);
    const slugs$: Observable<Record<string, string>> = slug
      ? this.mapCatalogService.getGroup$(slug).pipe(
        switchMap(group => group ? of(group) : this.mapCatalogService.getMap$(slug)),
        map(({ slugs }) => slugs),
        catchError(() => of({})))
      : of({});
    return slugs$.pipe(map(slugs => Object.fromEntries(
      SITE_LANGUAGES.map(language => [language, translateAddress(url, language, slugs[language])])
    )));
  }
}

import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'filterLanguage',
  standalone: true
})
export class FilterLanguagePipe implements PipeTransform {
  transform( languages : Language[], language: Language): Language[] {
    return  languages.filter(e=>e.localeId !== language.localeId)
  }
}
