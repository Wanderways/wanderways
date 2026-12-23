import { NgModule  } from '@angular/core';
import { CanDeactivateFn, RouterModule, Routes } from '@angular/router';
import { SightseeingComponent } from './core/sightseeing/sightseeing.component';
import { HomeComponent } from './core/home/home.component';
import { AboutComponent } from './core/about/about.component';
import { CreditsComponent } from './core/credits/credits.component';
import { MapsPageComponent } from './core/maps-page/maps-page.component';
import { TimeTrialComponent } from './core/games/time-trial/time-trial.component';
import { ABOUT_PATH, CREDITS_PATH, MAPS_PATH } from './shared/addresses/addresses';

const canLeaveGame: CanDeactivateFn<TimeTrialComponent> = game => game.canLeave();

const routes: Routes = [
  { path:'', component: HomeComponent },
  { path: MAPS_PATH, component: MapsPageComponent },
  { path: `${MAPS_PATH}/:slug`, component: TimeTrialComponent, canDeactivate: [canLeaveGame] },
  { path: CREDITS_PATH, component: CreditsComponent },
  { path: ABOUT_PATH, component: AboutComponent },
  { path:'sightseeing', component: SightseeingComponent }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
