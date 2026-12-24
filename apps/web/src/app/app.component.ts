import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ActivationEnd, Router } from '@angular/router';
import { filter, map, startWith } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class AppComponent {
  /** Whether the page takes the whole window, without the header nor the menu of the site: see the routes. */
  readonly immersive$ = this.router.events.pipe(
    filter(event => event instanceof ActivationEnd),
    map(({ snapshot }) => snapshot.data['immersive'] === true),
    startWith(false)
  );

  constructor(private router: Router) { }
}
