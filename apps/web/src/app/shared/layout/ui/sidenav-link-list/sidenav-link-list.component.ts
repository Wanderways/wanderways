import { Component, Input } from '@angular/core';
import { NavLink } from '../../utils/NavLink.interface';


@Component({
  selector: 'app-sidenav-link-list',
  templateUrl: './sidenav-link-list.component.html',
  styleUrls: ['./sidenav-link-list.component.scss'],
  standalone: false
})
export class SidenavLinkListComponent {

  @Input() linkList : NavLink[] = [];

}
