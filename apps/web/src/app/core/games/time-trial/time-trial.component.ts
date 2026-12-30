import { HttpErrorResponse } from '@angular/common/http';
import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { foundToCount, isCounted, resultOf, TimeTrial } from '@wanderways/game-core';
import { ExportedMap, ExportedMapGroup, ExportedTerritory } from '@wanderways/geo-data';
import { BehaviorSubject, EMPTY, Observable, of, Subscription } from 'rxjs';
import { catchError, map, switchMap, takeUntil, tap } from 'rxjs/operators';

import { MAPS_PATH, mapLink } from 'src/app/shared/addresses/addresses';
import { BestResultsService } from 'src/app/shared/services/best-results/best-results.service';
import { ConsistencyService } from 'src/app/shared/services/consistency/consistency.service';
import { DataListComponent } from 'src/app/shared/components/data-list/data-list.component';
import { TerritoriesState } from 'src/app/shared/components/map-generic/map-generic.component';
import { MapCatalogService } from 'src/app/shared/services/map-catalog/map-catalog.service';
import { GiveUpDialogComponent } from './give-up-dialog/give-up-dialog.component';
import { EndScreenChoice, EndScreenComponent, FinishedGame } from './end-screen/end-screen.component';
import { isOver, TimeTrialService } from './time-trial.service';
import { PageMetaService } from 'src/app/shared/services/page-meta.service';
import { photosOf } from 'src/app/shared/utils/photos';
import { preloadFlags } from 'src/app/shared/utils/preload-flags';
import { inBrowser, isBelowLargeScreen } from 'src/app/shared/utils/window-width';

const BLINK_MS = 1200;
const ALREADY_FOUND_MS = 1500;
/** Long enough to read two names, without hiding the map for long. */
const DETAILS_MS = 5000;

@Component({
  selector: 'app-time-trial',
  templateUrl: './time-trial.component.html',
  styleUrls: ['./time-trial.component.scss'],
  providers: [TimeTrialService],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class TimeTrialComponent implements OnInit, OnDestroy {
  /** The field only exists during a game, and is ready to type in as soon as it appears. */
  @ViewChild('field') set fieldRef(ref: ElementRef<HTMLInputElement> | undefined) {
    this.field = ref?.nativeElement;
    this.field?.focus();
  }

  @ViewChild('playAgainButton') private playAgainButton?: ElementRef<HTMLButtonElement>;

  @ViewChild(DataListComponent) private list?: DataListComponent;

  map?: ExportedMap;
  mapState: TerritoriesState = 'loading';
  private readonly reload$ = new BehaviorSubject<void>(undefined);
  private group?: ExportedMapGroup;
  selected?: ExportedTerritory;
  /** The territory described above the field, for a few seconds. */
  details?: ExportedTerritory;
  /** The territory the player has just entered again, if any. */
  alreadyFound?: string;
  blinking: readonly string[] = [];
  /** Filled once the game is over. */
  missed: readonly string[] = [];
  displaySideMenu = false;
  mobileDisplay = isBelowLargeScreen();

  private field?: HTMLInputElement;
  private stopLoadingFlags?: () => void;
  private readonly subscriptions = new Subscription();
  private blinkTimeout?: number;
  private detailsTimeout?: number;
  private alreadyFoundTimeout?: number;

  constructor(
    readonly timeTrial: TimeTrialService,
    private mapCatalogService: MapCatalogService,
    private dialog: MatDialog,
    private route: ActivatedRoute,
    private router: Router,
    private pageMeta: PageMetaService,
    private bestResults: BestResultsService,
    private consistency: ConsistencyService) { }

  ngOnInit(): void {
    this.subscriptions.add(this.timeTrial.ended$.subscribe(game => this.showEndScreen(game)));
    this.subscriptions.add(this.route.paramMap.pipe(
      switchMap(params => this.reload$.pipe(map(() => params.get("slug") ?? ""))),
      switchMap(slug => {
        this.mapState = 'loading';
        return this.mapCatalogService.getMap$(slug).pipe(catchError((error: unknown) => this.onMapError(error)));
      }),
      tap(loaded => this.startOn(loaded)),
      // Without its group, the game still works: the arrow leads to the maps.
      switchMap(loaded => this.mapCatalogService.groupOf$(loaded).pipe(catchError(() => of(undefined))))
    ).subscribe(group => this.group = group));
  }

  /** The territories first: the outline is only known with them. */
  loadMapAgain() {
    if (this.mapState === 'failed') this.reload$.next();
  }

  /** After the outline and the territories, which matter more. */
  loadFlags() {
    if (!inBrowser() || !this.map) return;
    this.stopLoadingFlags?.();
    this.stopLoadingFlags = preloadFlags(this.map.territories);
  }

  private onMapError(error: unknown): Observable<never> {
    // An unknown address. Otherwise, the map exists but the network failed: the player can try again.
    if (!inBrowser() || (error instanceof HttpErrorResponse && error.status === 404)) this.backToMaps();
    else this.mapState = 'failed';
    return EMPTY;
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    this.stopLoadingFlags?.();
    clearTimeout(this.blinkTimeout);
    clearTimeout(this.detailsTimeout);
    clearTimeout(this.alreadyFoundTimeout);
  }

  @HostListener('window:resize')
  onResize() {
    this.mobileDisplay = isBelowLargeScreen();
  }

  /** The browser asks for confirmation before leaving, since the game would be lost. */
  @HostListener('window:beforeunload', ['$event'])
  onBeforeUnload(event: BeforeUnloadEvent) {
    if (this.timeTrial.game.status !== 'playing') return;
    event.preventDefault();
    event.returnValue = true;
  }

  /** How many territories make the game count, even if the player gives up. */
  get foundToCount(): number {
    return foundToCount(this.timeTrial.game.answers.size);
  }

  get isOver(): boolean {
    return isOver(this.timeTrial.game);
  }

  onInput(field: HTMLInputElement) {
    const reaction = this.timeTrial.enterText(field.value);
    if (reaction.type === 'none') return;

    field.value = "";
    if (reaction.type === 'completed') return;

    const territory = this.map?.territories.find(({ id }) => id === reaction.territoryIds[0]);
    if (reaction.type === 'found') {
      this.select(territory);
    } else {
      this.blink(reaction.territoryIds);
      this.tellAlreadyFound(territory?.answers[0]);
    }
  }

  /** Found just now, or chosen on the map or in the list. */
  select(territory: ExportedTerritory | undefined) {
    this.selected = territory;
    // Without a change of selection, the list would not know that it was chosen again.
    if (territory) this.list?.show(territory);
    this.details = territory;
    this.alreadyFound = undefined;
    this.hideDetailsLater();
  }

  /** The territory stays selected on the map and in the list. */
  hideDetails() {
    clearTimeout(this.detailsTimeout);
    this.details = undefined;
    this.alreadyFound = undefined;
  }

  /** Once the game is over, the player explores: the line stays. */
  hideDetailsLater() {
    clearTimeout(this.detailsTimeout);
    if (this.isOver) return;
    this.detailsTimeout = window.setTimeout(() => this.details = undefined, DETAILS_MS);
  }

  /** The card stays while the pointer is over it. */
  keepDetails() {
    clearTimeout(this.detailsTimeout);
  }

  onGiveUp() {
    this.confirmGiveUp().subscribe(confirmed => {
      if (confirmed) this.timeTrial.giveUp();
      else this.returnToGame();
    });
  }

  /** To the page of the place, such as France. */
  leave() {
    this.router.navigate(this.group ? mapLink(this.group.slug) : ["/", MAPS_PATH]);
  }

  /** Leaving the page in the middle of a game means giving up: its results are kept, without the end screen. */
  canLeave(): Observable<boolean> {
    if (this.timeTrial.game.status !== 'playing') return of(true);
    return this.confirmGiveUp().pipe(tap(confirmed => {
      if (confirmed) this.keepResults(this.timeTrial.leave());
      else this.returnToGame();
    }));
  }

  /** Ready to type again, unless the results are open over the game: the focus stays in their drawer. */
  returnToGame() {
    if (!(this.mobileDisplay && this.displaySideMenu)) this.field?.focus();
  }

  /** The time goes on during the question, which goes away if the game ends. */
  private confirmGiveUp(): Observable<boolean> {
    const dialog = this.dialog.open<GiveUpDialogComponent, number, boolean>(GiveUpDialogComponent, {
      data: this.foundToCount - this.timeTrial.game.found.length,
      ariaLabelledBy: 'give-up-title',
      backdropClass: 'blurred-backdrop'
    });
    this.timeTrial.ended$.pipe(takeUntil(dialog.afterClosed())).subscribe(() => dialog.close());
    return dialog.afterClosed().pipe(map(confirmed => confirmed === true));
  }

  /** The same map again, empty and with all the time. */
  playAgain() {
    if (this.map) this.startOn(this.map);
  }

  private showEndScreen(game: TimeTrial) {
    const territories = this.map?.territories ?? [];
    this.missed = territories.map(({ id }) => id).filter(id => !game.found.includes(id));
    this.displaySideMenu = false;
    this.hideDetails();
    this.dialog.open<EndScreenComponent, FinishedGame, EndScreenChoice>(EndScreenComponent, {
      data: { game, territories, sectors: this.map?.sectors, ...this.keepResults(game) },
      ariaLabelledBy: 'end-screen-title',
      panelClass: 'end-screen-panel',
      backdropClass: 'end-screen-backdrop'
    }).afterClosed().subscribe(choice => {
      if (choice === 'play-again') this.playAgain();
      else if (choice === 'back-to-maps') this.backToMaps();
      // The field that had the focus is gone.
      else this.playAgainButton?.nativeElement.focus();
    });
  }

  /** What the end screen says of a finished game, and of those before. */
  private keepResults(game: TimeTrial): Pick<FinishedGame, 'result' | 'formerBest' | 'consistency'> {
    const result = resultOf(game, Date.now());
    const formerBest = this.map && this.bestResults.keep(this.map.id, result);
    const answer = this.map?.answer ?? 'name';
    const territoryIds = (this.map?.territories ?? []).map(({ id }) => id);
    if (isCounted(game)) this.consistency.add(answer, territoryIds, game.found);
    return { result, formerBest, consistency: this.consistency.of(answer, territoryIds) };
  }

  private backToMaps() {
    this.router.navigate(["/", MAPS_PATH]);
  }

  private startOn(loaded: ExportedMap) {
    this.pageMeta.describe({ section: 'maps', title: loaded.name, description: describeGame(loaded), slugs: loaded.slugs, mapId: photosOf(loaded) });
    this.map = loaded;
    this.mapState = 'ready';
    this.selected = undefined;
    this.hideDetails();
    this.missed = [];
    this.timeTrial.start(loaded.territories);
  }

  private tellAlreadyFound(answer: string | undefined) {
    clearTimeout(this.alreadyFoundTimeout);
    this.alreadyFound = answer;
    this.alreadyFoundTimeout = window.setTimeout(() => this.alreadyFound = undefined, ALREADY_FOUND_MS);
  }

  private blink(territoryIds: readonly string[]) {
    clearTimeout(this.blinkTimeout);
    this.blinking = territoryIds;
    this.blinkTimeout = window.setTimeout(() => this.blinking = [], BLINK_MS);
  }
}

/** The description of the map, then what the game asks. */
function describeGame({ description }: ExportedMap): string {
  const sentence = /[.!?]$/.test(description) ? description : `${description}.`;
  return `${sentence} ${$localize`:@@page-map-description:Name them all from memory before the time runs out.`}`;
}
