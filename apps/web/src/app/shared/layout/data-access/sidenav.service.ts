import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from "rxjs";
import { isBelowLargeScreen } from '../../utils/window-width';

@Injectable({
  providedIn: 'root'
})
export class SidenavService {


  get isDisplayed$() : Observable<boolean> {
    return this.displayed$.asObservable();
  }

  private displayed$: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(!isBelowLargeScreen());

  toggleDisplayed(){
    this.displayed$.next(!this.displayed$.value);
  }
}
