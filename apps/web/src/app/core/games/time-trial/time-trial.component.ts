import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { ExportedMap, ExportedTerritory } from '@wanderways/geo-data';
import { Observable, of, Subscription } from 'rxjs';
import { map, switchMap, takeUntil } from 'rxjs/operators';

import { HeaderDisplayService } from 'src/app/shared/services/header-display.service';
import { MapCatalogService } from 'src/app/shared/services/map-catalog/map-catalog.service';
import { SnackbarService } from 'src/app/shared/services/snackbar.service';
import { GiveUpDialogComponent } from './give-up-dialog/give-up-dialog.component';
import { isOver, TimeTrialService } from './time-trial.service';

const BLINK_MS = 1200;

@Component({
  selector: 'app-time-trial',
  templateUrl: './time-trial.component.html',
  styleUrls: ['./time-trial.component.scss'],
  providers: [TimeTrialService]
})
export class TimeTrialComponent implements OnInit, OnDestroy {
  @ViewChild('field') field?: ElementRef<HTMLInputElement>;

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
    private dialog: MatDialog,
    private route: ActivatedRoute,
    private router: Router) { }

  ngOnInit(): void {
    setTimeout(() => this.headerDisplayService.setPosition("relative"));
    this.mapLoading = this.route.queryParamMap.pipe(
      switchMap(params => this.mapCatalogService.getMap$(params.get("mapId") ?? ""))
    ).subscribe({
      next: loaded => this.startOn(loaded),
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
    return isOver(this.timeTrial.game);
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
        options: { duration: 1500, verticalPosition: 'top' }
      });
    }
  }

  onGiveUp() {
    this.confirmGiveUp().subscribe(confirmed => {
      if (confirmed) this.timeTrial.giveUp();
      else this.field?.nativeElement.focus();
    });
  }

  /** Leaving the page in the middle of a game means giving up. */
  canLeave(): Observable<boolean> {
    return this.timeTrial.game.status === 'playing' ? this.confirmGiveUp() : of(true);
  }

  /** The time goes on during the question, which goes away if the game ends. */
  private confirmGiveUp(): Observable<boolean> {
    const dialog = this.dialog.open<GiveUpDialogComponent, void, boolean>(GiveUpDialogComponent, {
      ariaLabelledBy: 'give-up-title',
      backdropClass: 'blurred-backdrop'
    });
    this.timeTrial.ended$.pipe(takeUntil(dialog.afterClosed())).subscribe(() => dialog.close());
    return dialog.afterClosed().pipe(map(confirmed => confirmed === true));
  }

  private startOn(loaded: ExportedMap) {
    this.map = loaded;
    this.selected = undefined;
    this.timeTrial.start(loaded.territories);
    setTimeout(() => this.field?.nativeElement.focus());
  }

  private blink(territoryIds: readonly string[]) {
    clearTimeout(this.blinkTimeout);
    this.blinking = territoryIds;
    this.blinkTimeout = window.setTimeout(() => this.blinking = [], BLINK_MS);
  }
}
