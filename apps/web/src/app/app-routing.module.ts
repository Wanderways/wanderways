import { inject, NgModule } from '@angular/core';
import { CanDeactivateFn, CanMatchFn, RouterModule, Routes } from '@angular/router';
import { of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { MapGroupPageComponent } from './core/map-group-page/map-group-page.component';
import { HomeComponent } from './core/home/home.component';
import { AboutComponent } from './core/about/about.component';
import { CreditsComponent } from './core/credits/credits.component';
import { MapsPageComponent } from './core/maps-page/maps-page.component';
import { TimeTrialComponent } from './core/games/time-trial/time-trial.component';
import { ABOUT_PATH, CHANGELOG_PATH, CREDITS_PATH, MAPS_PATH } from './shared/addresses/addresses';
import { MapCatalogService } from './shared/services/map-catalog/map-catalog.service';

const canLeaveGame: CanDeactivateFn<TimeTrialComponent> = game => game.canLeave();

/** Groups and maps share the same section: an address that is not a group leads to a map. */
const isMapGroup: CanMatchFn = (_route, [, slug]) =>
  inject(MapCatalogService).getGroup$(slug?.path ?? '').pipe(map(group => !!group), catchError(() => of(false)));

const routes: Routes = [
  { path:'', component: HomeComponent },
  { path: MAPS_PATH, component: MapsPageComponent },
  { path: `${MAPS_PATH}/:slug`, component: MapGroupPageComponent, canMatch: [isMapGroup], data: { headerOverPage: true } },
  { path: `${MAPS_PATH}/:slug`, component: TimeTrialComponent, canDeactivate: [canLeaveGame], data: { immersive: true } },
  { path: CREDITS_PATH, component: CreditsComponent },
  { path: ABOUT_PATH, component: AboutComponent },
  { path: CHANGELOG_PATH, loadComponent: () => import('./core/changelog/changelog.component').then(({ ChangelogComponent }) => ChangelogComponent) }
];

// The first page is known before the site is drawn: a game never shows the header, even for a moment.
@NgModule({
  imports: [RouterModule.forRoot(routes, { initialNavigation: 'enabledBlocking' })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
