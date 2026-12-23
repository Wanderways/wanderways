import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from "rxjs";
import { windowWidth } from '../../utils/window-width';

@Injectable({
  providedIn: 'root'
})
export class SidenavService {


  get isDisplayed$() : Observable<boolean> {
    return this.displayed$.asObservable();
  }

  private displayed$: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(windowWidth() > 1024);

  toggleDisplayed(){
    this.displayed$.next(!this.displayed$.value);
  }
}
