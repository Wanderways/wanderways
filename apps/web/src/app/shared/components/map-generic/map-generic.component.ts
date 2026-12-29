import { Component, ElementRef, Input, OnChanges, OnDestroy, Output, EventEmitter, ViewChild, SimpleChanges, ChangeDetectionStrategy } from '@angular/core';
import { ExportedTerritory } from '@wanderways/geo-data';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { MapSvg } from '../../interfaces/maps_svg.interface';
import { MapSvgService } from '../../services/map-svg/map-svg.service';
import { pan, zoom, resetTransform, Coordinates } from './mapTransformUtils/index';
import { inBrowser } from '../../utils/window-width';

/** Where the loading of the territories is: the page loads them, and this component the outline. */
export type TerritoriesState = 'loading' | 'ready' | 'failed';

const HINT_MS = 1200;
/** A shorter wait is not told: the message would only flash. */
const SHORT_WAIT_MS = 200;

@Component({
  selector: 'app-map-generic',
  templateUrl: './map-generic.component.html',
  styleUrls: ['./map-generic.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class MapGenericComponent implements OnChanges, OnDestroy {

  @Input() outline = "";
  @Input() territories: readonly ExportedTerritory[] = [];
  /** Without its territories, an outline would not react: it is not shown if they cannot be loaded. */
  @Input() territoriesState: TerritoriesState = 'ready';
  @Input() visibleBorder = true;
  /**
   * Whether the map is part of a page that scrolls: the wheel and one finger then belong to the page,
   * and the map asks for Ctrl + wheel or two fingers. In a game, nothing scrolls and the map takes every gesture.
   */
  @Input() pageScrolls = false;

  /** Whether to mark where the capitals are, on the outlines that know it. */
  @Input() showCapitals = false;

  /** In game, territories reveal nothing until they are found, or missed at the end. */
  @Input() inGame = false;
  @Input() found: readonly string[] = [];
  @Input() missed: readonly string[] = [];
  /** Territories to blink, because the player has just entered them again. */
  @Input() blinking: readonly string[] = [];

  @Input() selected: ExportedTerritory | undefined = undefined;
  @Output() selectedChange = new EventEmitter<ExportedTerritory | undefined>();

  /** The player tries again to load a map: the page may have something else to load again. */
  @Output() triedAgain = new EventEmitter<void>();
  /** The map is there after another try, and the button that had the focus goes away. */
  @Output() loadedAgain = new EventEmitter<void>();

  /** The outline is there: what can wait may be loaded. */
  @Output() outlineLoaded = new EventEmitter<void>();

  @ViewChild('mapRef') mapRef: ElementRef<SVGSVGElement> | undefined;
  @ViewChild('groupRef') groupRef: ElementRef<SVGGElement> | undefined;

  loadedMap: MapSvg | undefined = undefined;

  /** Whether the outline takes long enough to load to tell the player. */
  isSlow = false;
  isLoading = false;
  /** Until the outline and the territories are there: while trying again, the button stays, to keep the focus. */
  hasFailed = false;
  private hasOutlineFailed = false;
  private slowTimeout?: number;
  private loading?: Subscription;

  /** The gesture to explain, for a moment, after one that only scrolls the page. */
  hint?: 'wheel' | 'touch';
  /** Kept while the hint fades out. */
  lastHint: 'wheel' | 'touch' = 'wheel';
  readonly zoomKey = inBrowser() && /Mac/.test(navigator.platform) ? '⌘' : 'Ctrl';
  private hintTimeout?: number;

  private areas: Record<AreaState, Set<string>> = {
    found: new Set(), missed: new Set(), blinking: new Set(), selected: new Set(), neighbour: new Set()
  };

  /** A point for each capital: its size comes from its stroke, which does not change with the zoom. */
  capitals: string[] = [];

  /** The areas that belong to a territory of the map. */
  private used = new Set<string>();

  mouseStates: MouseStates = {
    isPanned: false,
    isClickDown: false,
    pointerDownEvents: [],
    lastX: 0,
    lastY: 0
  }

  /**
   * Represents the id of an interval. When launched, equals the id of the generated interval. When want to stop, then just clear the interval via its ID
   */
  scallingIntervalId: number | undefined = undefined;

  pinchingTimeoutId: number | undefined = undefined;

  /**
   * Allows to know the state of the map :Panned, scaled or else.
   * Should never be null.
   */
  private currentMatrix!: DOMMatrix;

  constructor(private mapSvgService: MapSvgService) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.outline && this.outline) {
      this.hasFailed = this.hasOutlineFailed = false;
      this.loadOutline();
    }
    if (changes.territoriesState) this.settle();
    this.used = this.areasOf(() => true);
    this.placeCapitals();
    this.areas = {
      found: this.areasOf(({ id }) => this.found.includes(id)),
      missed: this.areasOf(({ id }) => this.missed.includes(id)),
      blinking: this.areasOf(({ id }) => this.blinking.includes(id)),
      selected: this.areasOf(({ id }) => id === this.selected?.id),
      neighbour: this.areasOf(({ id, parent }) =>
        !this.inGame && !!parent && parent === this.selected?.parent && id !== this.selected.id)
    };
  }

  ngOnDestroy() {
    clearTimeout(this.hintTimeout);
    this.loading?.unsubscribe();
  }

  is(state: AreaState, areaId: string): boolean {
    return this.areas[state].has(areaId);
  }

  /** Whether an area belongs to no territory of the map: it stays in the background and cannot be selected. */
  isNeutral(areaId: string): boolean {
    return this.territories.length > 0 && !this.used.has(areaId);
  }

  areaClick(areaId: string): void {
    const territory = this.territories.find(({ areas }) => areas.includes(areaId));
    if (this.inGame && !(territory && [...this.found, ...this.missed].includes(territory.id))) return;
    this.selectedChange.emit(territory);
  }

  private areasOf(accepts: (territory: ExportedTerritory) => boolean): Set<string> {
    return new Set(this.territories.filter(accepts).flatMap(({ areas }) => areas));
  }

  private placeCapitals() {
    const marks = this.showCapitals ? this.loadedMap?.capitals ?? [] : [];
    // By territory, not by area: a map of regions is drawn with departments, whose chief towns are not the answers.
    const ids = new Set(this.territories.map(({ id }) => id));
    this.capitals = marks.filter(({ id }) => ids.has(id)).map(({ x, y }) => `M${x},${y}h0`);
  }

  tryAgain() {
    this.triedAgain.emit();
    if (this.hasOutlineFailed) this.loadOutline();
  }

  private loadOutline() {
    this.loading?.unsubscribe();
    this.isLoading = true;
    if (inBrowser()) this.slowTimeout = window.setTimeout(() => this.isSlow = true, SHORT_WAIT_MS);
    this.loading = this.mapSvgService.getMapSvg(this.outline).pipe(finalize(() => this.stopWaiting())).subscribe({
      next: svg => {
        this.loadedMap = svg;
        this.hasOutlineFailed = false;
        this.placeCapitals();
        this.settle();
        this.placeMap();
        this.outlineLoaded.emit();
      },
      error: (error: unknown) => {
        // A page must not be generated without its map: the build fails.
        if (!inBrowser()) throw error;
        // Not the outline of another map, chosen before this one
        this.loadedMap = undefined;
        this.hasOutlineFailed = true;
        this.settle();
      }
    });
  }

  /** Tells a failure at once, and the end of it only when both the outline and the territories are there. */
  private settle() {
    if (this.hasOutlineFailed || this.territoriesState === 'failed') {
      this.hasFailed = true;
    } else if (this.hasFailed && this.loadedMap && this.territoriesState === 'ready') {
      if (document.activeElement?.id === 'load-map-again') this.loadedAgain.emit();
      this.hasFailed = false;
      this.placeMap();
    }
  }

  private placeMap() {
    // Pages generated at build time have no SVG geometry: the map is placed once in the browser.
    if (!inBrowser()) return;
    // Make it so transform matrix wait for the map to be fully generated by Ivy before effectively be created
    // The map is gone if something failed in the meantime.
    setTimeout(() => { if (this.mapRef) this.resetTransform(); }, 100);
  }

  private stopWaiting() {
    clearTimeout(this.slowTimeout);
    this.isSlow = false;
    this.isLoading = false;
  }

  /**
   * Sets current mousestates as `panning`
   * @param event
   */
  panningBegin(event: MouseEvent) {
    if (event instanceof PointerEvent) {
      this.mouseStates.pointerDownEvents.push(event);
    }

    if (event.button === 1 || !matchMedia('(pointer:fine)').matches) {
      event.preventDefault();
      this.mouseStates.isPanned = true;
    }
  }

  /**
   * Sets current mousestates as not `panning`
   * @param event
   */
  panningEnd(event: MouseEvent) {
    this.mouseStates.lastX = 0;
    this.mouseStates.lastY = 0;
    if (event instanceof PointerEvent) {
      this.mouseStates.pointerDownEvents = this.mouseStates.pointerDownEvents.filter(e => e.pointerId !== event.pointerId);
    }
    if (event.button === 1 || !matchMedia('(pointer:fine)').matches) {
      event.preventDefault();
      this.mouseStates.isPanned = false;
    }
  }

  /**
   * Apply correct transform on map depending on : If on mobile, if pinching, if middle click
   * @param mouseMove A mouseMove event that may be of type PointerEvent (case of mobile)
   */
  pointerMove(mouseMove: MouseEvent) {
    // If on mobile device
    if (mouseMove instanceof PointerEvent) {
      if (this.pageScrolls) this.panWithTwoFingers(mouseMove);
      // Find this event in the cache and update its record with this event
      this.mouseStates.pointerDownEvents[this.mouseStates.pointerDownEvents.findIndex(e => mouseMove.pointerId === e.pointerId)] = mouseMove;
    }
    // If two pointer at a time, then check if should try to zoom
    if (this.mouseStates.pointerDownEvents.length === 2) {
      if (!this.pinchingTimeoutId) {
        // Set a timeout to debounce pinch event that can trigger many events at a time
        this.pinchingTimeoutId = window.setTimeout(() => { this.pinchingTimeoutId = undefined }, 50);
        const firstPointer = this.mouseStates.pointerDownEvents[0],
          secondPointer = this.mouseStates.pointerDownEvents[1];
        // Origin distance between pointers
        const originDist = Math.sqrt((firstPointer.clientX - secondPointer.clientX) ** 2
          + (firstPointer.clientY - secondPointer.clientY) ** 2);
        // Distance between pointers after mov
        const newDist = Math.sqrt(((firstPointer.x + firstPointer.movementX) - (secondPointer.x + secondPointer.movementX)) ** 2
          + ((firstPointer.y + firstPointer.movementY) - (secondPointer.y + secondPointer.movementY)) ** 2);
        this.zoom((newDist - originDist) / window.devicePixelRatio * 15, { x: (secondPointer.clientX + firstPointer.clientX) / 2, y: (secondPointer.clientY + firstPointer.clientY) / 2 });
      }
    } else if (this.mouseStates.pointerDownEvents.length === 1 && !this.belongsToPage(mouseMove)) {
      // if first move on panning, then do not move (else you'll get a X - 0 which makes the map take your thumb as origin)
      if (this.mouseStates.lastX !== 0 && this.mouseStates.lastY !== 0) {

        mouseMove.preventDefault();
        this.panning(mouseMove.clientX - this.mouseStates.lastX, mouseMove.clientY - this.mouseStates.lastY);
      }
    }
    // Register last positions
    this.mouseStates.lastX = mouseMove.clientX;
    this.mouseStates.lastY = mouseMove.clientY;
  }

  /**
   * Gives the deltas to apply on map to pan
   * @param mouseMove
   */
  panning(movementX: number, movementY: number) {
    if (this.mouseStates.isPanned) {
      this.pan({ x: movementX, y: movementY })
    }
  }

  /**
   * Apply the panning to the map
   * @param deltaCoordinates
   */
  pan(deltaCoordinates: Coordinates) {
    this.currentMatrix = pan({
      currentTransform: this.currentMatrix,
      containerElement: this.mapRef!.nativeElement,
      toPanElement: this.groupRef!.nativeElement,
      deltaCoordinates: deltaCoordinates
    });
  }

  /**
   * Scalling with the wheel
   * @param event
   */
  wheelEvent(event: WheelEvent) {
    // Pinching a trackpad also sends a wheel event with Ctrl.
    if (this.pageScrolls && !event.ctrlKey && !event.metaKey) {
      this.showHint('wheel');
      return;
    }
    event.preventDefault();
    const coordinates = {
      x: event.x,
      y: event.y
    };
    this.zoom(-event.deltaY, coordinates);
  }

  /** Two fingers move the map: the browser must not scroll the page with them. */
  keepTwoFingers(event: TouchEvent) {
    if (this.pageScrolls && event.touches.length > 1 && event.cancelable) event.preventDefault();
  }

  /** The browser takes the finger to scroll the page. */
  pointerCancel(event: PointerEvent) {
    if (this.belongsToPage(event) && this.mouseStates.pointerDownEvents.length === 1) this.showHint('touch');
    this.panningEnd(event);
  }

  private belongsToPage(event: MouseEvent): boolean {
    return this.pageScrolls && event instanceof PointerEvent && event.pointerType === 'touch';
  }

  /** The map follows the middle of the two fingers: each one moves it by half. */
  private panWithTwoFingers(event: PointerEvent) {
    const fingers = this.mouseStates.pointerDownEvents;
    const before = fingers.find(({ pointerId }) => pointerId === event.pointerId);
    if (fingers.length === 2 && before) this.pan({ x: (event.clientX - before.clientX) / 2, y: (event.clientY - before.clientY) / 2 });
  }

  private showHint(hint: 'wheel' | 'touch') {
    clearTimeout(this.hintTimeout);
    this.hint = this.lastHint = hint;
    this.hintTimeout = window.setTimeout(() => this.hint = undefined, HINT_MS);
  }

  /** A click without a pointer comes from the keyboard: one step. */
  keyboardZoom(event: MouseEvent, zoomIn: boolean) {
    if (event.detail > 0) return;
    const { x, y, width, height } = this.mapRef!.nativeElement.getBoundingClientRect();
    this.zoom((zoomIn ? 1 : -1) * 300, { x: x + width / 2, y: y + height / 2 });
  }

  /**
   * Scalling in or out
   */
  scaleClick(zoomIn: boolean) {
    // If no current scalling loop, then do nothing
    if (!this.scallingIntervalId) {
      this.scallingIntervalId = window.setInterval(() => {
        const element: DOMRect = this.mapRef!.nativeElement.getBoundingClientRect();
        const coordinates = {
          x: element.width / 2 + element.x,
          y: element.height / 2 + element.y
        };
        this.zoom((zoomIn ? 1 : -1) * 100, coordinates);
      }, 50);
    }
  }

  /**
   * Stops the zoom loop
   */
  zoomStop() {
    clearInterval(this.scallingIntervalId!);
    this.scallingIntervalId = undefined;
  }

  /**
   * Reset the map to its initial state
   */
  resetTransform() {
    this.currentMatrix = this.mapRef!.nativeElement.createSVGMatrix();
    resetTransform(this.mapRef!.nativeElement, this.groupRef!.nativeElement);
    this.setLandWidth(this.currentMatrix.a);
  }

  /**
   * Zooms in the map at the given coordinates for the given delta
   * @param scale A delta corresponding to the percentage to zoom (e.g : 0.8 or 1.2)
   * @param coordinates Some relative to a box coordinates to zoom to
   */
  zoom(scale: number, coordinates: { x: number, y: number }) {
    this.currentMatrix = zoom({
      deltaScale: scale,
      currentTransform: this.currentMatrix,
      containerElement: this.mapRef!.nativeElement,
      toScaleElement: this.groupRef!.nativeElement,
      coordinates: coordinates
    });
    this.setLandWidth(this.currentMatrix.a);
  }

  /**
   * Adapt the land stroke to the current scale
   * @param scale A scale to adapt to
   */
  setLandWidth(scale: number) {
    document.documentElement.style.setProperty('--land-stroke', (0.4 / scale) + "px");
  }
}

type AreaState = 'found' | 'missed' | 'blinking' | 'selected' | 'neighbour';

interface MouseStates {
  isPanned: boolean,
  isClickDown: boolean,
  pointerDownEvents: PointerEvent[],
  lastX: number,
  lastY: number
}
