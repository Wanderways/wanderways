import { NgModule  } from '@angular/core';
import { CanDeactivateFn, RouterModule, Routes } from '@angular/router';
import { SightseeingComponent } from './core/sightseeing/sightseeing.component';
import { HomeComponent } from './core/home/home.component';
import { CreditsComponent } from './core/credits/credits.component';
import { MapsPageComponent } from './core/maps-page/maps-page.component';
import { TimeTrialComponent } from './core/games/time-trial/time-trial.component';

const canLeaveGame: CanDeactivateFn<TimeTrialComponent> = game => game.canLeave();

const routes: Routes = [
  { path:'', component: HomeComponent },
  { path:'maps', component: MapsPageComponent },
  { path:'credits', component: CreditsComponent },
  { path:'sightseeing', component: SightseeingComponent },
  { path:'game', children: [
    { path:'time-trial', component: TimeTrialComponent, canDeactivate: [canLeaveGame] }
  ]}
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
