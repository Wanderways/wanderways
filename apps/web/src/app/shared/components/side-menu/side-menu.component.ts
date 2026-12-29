import { Component, ElementRef, EventEmitter, HostBinding, HostListener, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { GENERATED_CLASS, inBrowser, isBelowLargeScreen } from '../../utils/window-width';

@Component({
  selector: 'app-side-menu',
  templateUrl: './side-menu.component.html',
  styleUrls: ['./side-menu.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class SideMenuComponent implements OnChanges, OnInit {

  @Input() direction: ('left' | 'right') = 'left';


  /**
   * Explanations :
   * - reactive : means that the class will change from sticky to fixed depending on screen width
   * - sticky : on the same level as other stuff. Mean it will push away other content to take needed space
   * - fixed : on top of content, will be accompagnied with a backdrop to darken the background
   */
  @Input() behavior: ('reactive' | 'sticky' | 'fixed') = 'sticky';
  @HostBinding('class') protected class = 'sticky';


  @Input() displaySideMenu: boolean | undefined = undefined;
  @Output() displaySideMenuChange = new EventEmitter<void>();

  @ViewChild('container') private container?: ElementRef<HTMLElement>;
  /** What had the focus before the drawer opened: the button that opened it, most of the time. */
  private opener: Element | null = null;

  isSmallDevice = false;

  /** Whether the menu was opened or closed since it is displayed: a page that loads must not push its content. */
  toggled = false;

  ngOnChanges({ displaySideMenu }: SimpleChanges): void {
    if (!displaySideMenu || displaySideMenu.firstChange) return;
    this.toggled = true;
    if (this.isOverPage) this.moveFocus();
  }

  ngOnInit(): void {
    if (this.behavior === 'reactive') {// Depends on size
      this.followWindow();
    } else {// Depends on initialisation
      this.class = this.behavior;
      this.class += ' ' + this.direction;
    }
  }

  /** Over the page, the drawer must be closed before going on: it keeps the focus until then. */
  get isOverPage(): boolean {
    return this.isSmallDevice || this.behavior === 'fixed';
  }

  @HostListener('keydown.escape')
  protected onEscape() {
    if (this.isOverPage && this.displaySideMenu) this.displaySideMenuEvent();
  }

  /** Once the page is drawn again: neither the drawer, before, nor the button that opens it, after, can take the focus while hidden. */
  private moveFocus() {
    const drawer = this.container?.nativeElement;
    if (this.displaySideMenu && drawer?.contains(document.activeElement)) return;
    if (this.displaySideMenu) {
      this.opener = document.activeElement;
      setTimeout(() => this.displaySideMenu && drawer?.focus({ preventScroll: true }));
    } else if (drawer?.contains(document.activeElement)) {
      setTimeout(() => {
        // Unless something else took it in the meantime, such as the end of the game.
        const isFree = document.activeElement === document.body || drawer.contains(document.activeElement);
        if (isFree && this.opener instanceof HTMLElement) this.opener.focus({ preventScroll: true });
      });
    }
  }

  /**
   * Emits the event that the side menu is being toggled
   */
  displaySideMenuEvent() {
    this.displaySideMenuChange.emit();
  }

  @HostListener('window:resize')
  protected onWindowResize() {
    // Only this behavior depends on the size of the window.
    if (this.behavior !== 'reactive') return;
    const wasOverPage = this.isOverPage;
    this.followWindow();
    if (!wasOverPage && this.isOverPage && this.displaySideMenu) this.moveFocus();
  }

  private followWindow() {
    this.isSmallDevice = isBelowLargeScreen();
    this.class = this.isSmallDevice ? 'fixed' : 'sticky';
    this.class += ' ' + this.direction;
    if (!inBrowser()) this.class += ' ' + GENERATED_CLASS;
  }
}
