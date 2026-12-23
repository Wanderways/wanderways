import { Component, EventEmitter, HostBinding, HostListener, Input, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
import { windowWidth } from '../../utils/window-width';

@Component({
  selector: 'app-side-menu',
  templateUrl: './side-menu.component.html',
  styleUrls: ['./side-menu.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class SideMenuComponent implements OnInit {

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

  isSmallDevice = false;

  ngOnInit(): void {
    if (this.behavior === 'reactive') {// Depends on size
      this.onWindowResize();
    } else {// Depends on initialisation
      this.class = this.behavior;
      this.class += ' ' + this.direction;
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
    this.isSmallDevice = windowWidth() <= 1024;
    this.class = this.isSmallDevice ? 'fixed' : 'sticky';
    this.class += ' ' + this.direction;

  }
}
