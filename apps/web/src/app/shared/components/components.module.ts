import { NgModule } from '@angular/core';
import { A11yModule } from '@angular/cdk/a11y';
import { CommonModule } from '@angular/common';
import { LanguageSelectorComponent, FilterLanguagePipe } from './language-selector/language-selector.component';
import { SideMenuComponent } from './side-menu/side-menu.component';
import { RouterModule } from '@angular/router';
import { ProgressBarComponent } from './progress-bar/progress-bar.component';
import { TimerComponent } from './timer/timer.component';
import { MapGenericComponent } from './map-generic/map-generic.component';
import { MapDisclaimerComponent } from './map-disclaimer/map-disclaimer.component';
import { TerritoryLineComponent } from './territory-line/territory-line.component';
import { SectorLineComponent } from './sector-line/sector-line.component';
import { DataListComponent } from './data-list/data-list.component';

const components = [
  LanguageSelectorComponent,
  SideMenuComponent,
  ProgressBarComponent,
  TimerComponent,
  MapGenericComponent,
  DataListComponent,
  SectorLineComponent,
  TerritoryLineComponent,
  MapDisclaimerComponent
]

@NgModule({
  declarations: [
    ...components,
  ],
  imports: [
    A11yModule,
    CommonModule,
    RouterModule,
    FilterLanguagePipe
  ],
  exports: [
    ...components
  ]
})
export class ComponentsModule { }
