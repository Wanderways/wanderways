import { Component, HostListener, Input, ChangeDetectionStrategy } from '@angular/core';
import { SidenavService } from '../../data-access/sidenav.service';
import { GENERATED_CLASS, inBrowser } from '../../../utils/window-width';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class HeaderComponent {

  /** Over the top of the page, which starts under it, instead of above the page. */
  @Input() overPage = false;
  isScrolled = false;
  readonly generatedClass = inBrowser() ? '' : GENERATED_CLASS;

  constructor(public sidenavService : SidenavService) { }

  /**
   * On scroll, if not top page, then blur header
   */
  @HostListener('window:scroll')
  onScroll() {
    this.isScrolled = window.scrollY > 0;
  }
}
