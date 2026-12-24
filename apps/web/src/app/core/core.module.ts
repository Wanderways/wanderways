import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { HomeComponent } from './home/home.component';

import {MatRippleModule} from '@angular/material/core';
import { AboutComponent } from './about/about.component';
import { CreditsComponent } from './credits/credits.component';
import { MapsPageComponent } from './maps-page/maps-page.component';
import { RouterModule } from '@angular/router';
import { MapGroupPageComponent } from './map-group-page/map-group-page.component';
import { ComponentsModule } from '../shared/components/components.module';
import { TimeTrialComponent } from './games/time-trial/time-trial.component';
import { MatDialogModule } from '@angular/material/dialog';
import { LeaveButtonComponent } from './games/time-trial/leave-button/leave-button.component';
import { FoundTerritoryComponent } from './games/time-trial/found-territory/found-territory.component';
import { EndScreenComponent } from './games/time-trial/end-screen/end-screen.component';
import { GiveUpDialogComponent } from './games/time-trial/give-up-dialog/give-up-dialog.component';
import { MapTileComponent } from '../shared/components/map-tile/map-tile.component';

const components  = [
  HomeComponent,
  MapsPageComponent,
  CreditsComponent,
  AboutComponent,
  MapGroupPageComponent,
  TimeTrialComponent,
  GiveUpDialogComponent,
  EndScreenComponent,
  FoundTerritoryComponent,
  LeaveButtonComponent
]

const matModules  =[
  MatRippleModule
]
@NgModule({
  declarations: [
    ...components
  ],
  imports: [
    CommonModule,
    RouterModule,
    ComponentsModule,
    MatDialogModule,
    MapTileComponent,
    ...matModules
  ]
})
export class CoreModule { }
