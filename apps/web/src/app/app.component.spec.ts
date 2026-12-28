import { Component, NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { AppComponent } from './app.component';

@Component({ template: '', standalone: false })
class PageComponent { }

describe('AppComponent', () => {
  let component : AppComponent;
  let fixture : ComponentFixture<AppComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes([
          { path: 'maps', component: PageComponent },
          { path: 'group', component: PageComponent, data: { headerOverPage: true } },
          { path: 'game', component: PageComponent, data: { immersive: true } }
        ])
      ],
      declarations: [
        AppComponent,
        PageComponent
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();
    fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
  });

  it('should create the app', () => {
    component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });


  it('should render main-content div', () => {
    const compiled : HTMLElement = fixture.debugElement.nativeElement;
    expect(compiled.querySelector('div#main-content')).toBeTruthy();
  });

  it('should render the sidenav component', () => {
    const sidenavElementDe = fixture.debugElement.query(By.css('app-sidenav'));
    expect(sidenavElementDe.nativeElement).toBeTruthy();
  });

  it('should render the header component', () => {
    const headerElementDe = fixture.debugElement.query(By.css('app-header'));
    expect(headerElementDe.nativeElement).toBeTruthy();
  });

  it('should hide the header and the menu on an immersive page only', async () => {
    const page: HTMLElement = fixture.nativeElement;
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/game');
    fixture.detectChanges();
    expect(page.querySelector('app-header, app-sidenav')).toBeNull();
    await router.navigateByUrl('/maps');
    fixture.detectChanges();
    expect(page.querySelectorAll('app-header, app-sidenav').length).toBe(2);
  });

  it('should lay the header over the pages that ask for it only', async () => {
    const router = TestBed.inject(Router);
    const overPage = () => fixture.debugElement.query(By.css('app-header')).properties['overPage'];
    await router.navigateByUrl('/group');
    fixture.detectChanges();
    expect(overPage()).toBe(true);
    await router.navigateByUrl('/maps');
    fixture.detectChanges();
    expect(overPage()).toBe(false);
    await router.navigateByUrl('/game');
    fixture.detectChanges();
    await router.navigateByUrl('/group');
    fixture.detectChanges();
    expect(overPage()).toBe(true);
  });

  it('should render the router outlet', () => {
    const routerOutletElementDe = fixture.debugElement.query(By.css('router-outlet'));
    expect(routerOutletElementDe.nativeElement).toBeTruthy();
  });
});
