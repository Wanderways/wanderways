import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ActivationEnd, Router } from '@angular/router';
import { Observable } from 'rxjs';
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
  readonly immersive$ = this.routeSays$('immersive');

  /** Whether the header lies over the photo at the top of the page, instead of above the page. */
  readonly headerOverPage$ = this.routeSays$('headerOverPage');

  constructor(private router: Router) { }

  private routeSays$(name: string): Observable<boolean> {
    return this.router.events.pipe(
      filter(event => event instanceof ActivationEnd),
      map(({ snapshot }) => snapshot.data[name] === true),
      startWith(false)
    );
  }
}
