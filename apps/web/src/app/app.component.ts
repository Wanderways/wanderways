import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ActivationEnd, Data, Router } from '@angular/router';
import { filter, map, shareReplay, startWith } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class AppComponent {
  /** What the route of the page says. Kept, for a header created again after a game. */
  private readonly routeData$ = this.router.events.pipe(
    filter(event => event instanceof ActivationEnd),
    map(({ snapshot }) => snapshot.data),
    startWith<Data>({}),
    shareReplay(1)
  );

  /** Whether the page takes the whole window, without the header nor the menu of the site: see the routes. */
  readonly immersive$ = this.routeData$.pipe(map(data => data['immersive'] === true));

  /** Whether the header lies over the photo at the top of the page, instead of above the page. */
  readonly headerOverPage$ = this.routeData$.pipe(map(data => data['headerOverPage'] === true));

  constructor(private router: Router) { }
}
