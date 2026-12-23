import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { NavLink } from '../../utils/NavLink.interface';


@Component({
  selector: 'app-sidenav-link-list',
  templateUrl: './sidenav-link-list.component.html',
  styleUrls: ['./sidenav-link-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class SidenavLinkListComponent {

  @Input() linkList : NavLink[] = [];

}
