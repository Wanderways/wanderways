import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ExportedMap, ExportedTerritory } from '@wanderways/geo-data';
import { Subscription } from 'rxjs';
import { switchMap } from 'rxjs/operators';

import { HeaderDisplayService } from 'src/app/shared/services/header-display.service';
import { MapCatalogService } from 'src/app/shared/services/map-catalog/map-catalog.service';
import { SnackbarService } from 'src/app/shared/services/snackbar.service';
import { TimeTrialService } from './time-trial.service';

const BLINK_MS = 1200;

@Component({
  selector: 'app-time-trial',
  templateUrl: './time-trial.component.html',
  styleUrls: ['./time-trial.component.scss'],
  providers: [TimeTrialService]
})
export class TimeTrialComponent implements OnInit, OnDestroy {
  map?: ExportedMap;
  selected?: ExportedTerritory;
  blinking: readonly string[] = [];
  displaySideMenu = false;
  mobileDisplay = window.innerWidth < 1024;

  private mapLoading?: Subscription;
  private blinkTimeout?: number;

  constructor(
    readonly timeTrial: TimeTrialService,
    private mapCatalogService: MapCatalogService,
    private headerDisplayService: HeaderDisplayService,
    private snackbarService: SnackbarService,
    private route: ActivatedRoute,
    private router: Router) { }

  ngOnInit(): void {
    setTimeout(() => this.headerDisplayService.setPosition("relative"));
    this.mapLoading = this.route.queryParamMap.pipe(
      switchMap(params => this.mapCatalogService.getMap$(params.get("mapId") ?? ""))
    ).subscribe({
      next: map => this.startOn(map),
      error: () => this.router.navigate(["/maps"])
    });
  }

  ngOnDestroy(): void {
    this.mapLoading?.unsubscribe();
    clearTimeout(this.blinkTimeout);
    this.headerDisplayService.setPosition("sticky");
  }

  @HostListener('window:resize')
  onResize() {
    this.mobileDisplay = window.innerWidth < 1024;
  }

  /** The browser asks for confirmation before leaving, since the game would be lost. */
  @HostListener('window:beforeunload', ['$event'])
  onBeforeUnload(event: BeforeUnloadEvent) {
    if (this.timeTrial.game.status !== 'playing') return;
    event.preventDefault();
    event.returnValue = true;
  }

  get isOver(): boolean {
    return !['ready', 'playing'].includes(this.timeTrial.game.status);
  }

  onInput(field: HTMLInputElement) {
    const reaction = this.timeTrial.enterText(field.value);
    if (reaction.type === 'none') return;

    field.value = "";
    const territory = this.map?.territories.find(({ id }) => id === reaction.territoryIds[0]);
    if (reaction.type === 'found') {
      this.selected = territory;
    } else {
      this.blink(reaction.territoryIds);
      this.snackbarService.addMessage({
        message: $localize`:@@time-trial-area-already-found:You've already found '${territory?.answers[0]}'`,
        acceptButton: "",
        options: { duration: 1500 }
      });
    }
  }

  private startOn(map: ExportedMap) {
    this.map = map;
    this.selected = undefined;
    this.timeTrial.start(map.territories);
  }

  private blink(territoryIds: readonly string[]) {
    clearTimeout(this.blinkTimeout);
    this.blinking = territoryIds;
    this.blinkTimeout = window.setTimeout(() => this.blinking = [], BLINK_MS);
  }
}
