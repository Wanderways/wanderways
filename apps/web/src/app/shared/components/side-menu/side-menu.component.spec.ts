import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SideMenuComponent } from './side-menu.component';
import { By } from '@angular/platform-browser';

const WIDTHS = { mobile: 320, screen: 1440 };
const initialWidth = window.innerWidth;

/** Gives the window the width of a device, as the component reads it. */
const viewport = {
  set: (device: keyof typeof WIDTHS) => setWidth(WIDTHS[device]),
  reset: () => setWidth(initialWidth)
};

function setWidth(width: number) {
  Object.defineProperty(window, 'innerWidth', { value: width, configurable: true });
}

describe('SideMenuComponent', () => {
  let component: SideMenuComponent;
  let fixture: ComponentFixture<SideMenuComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SideMenuComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SideMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });



  describe("when 'reactive' behavior given", () => {
    beforeEach(() => {
      component.behavior = "reactive";
      fixture.detectChanges();
    });

    it("should have 'fixed' on mobile (<1024)", () => {
      viewport.set("mobile")
      component.ngOnInit();
      fixture.detectChanges();
      const sideMenuComponentDom: HTMLElement = fixture.debugElement.nativeElement;

      expect(sideMenuComponentDom.classList).toContain("fixed")
      expect(component.isSmallDevice).toBe(true)
    })

    it("should have 'sticky' on desktop (>1024)", () => {
      viewport.set("screen")
      component.ngOnInit();
      fixture.detectChanges();
      const sideMenuComponentDom: HTMLElement = fixture.debugElement.nativeElement;
      expect(sideMenuComponentDom.classList).toContain("sticky")
      expect(component.isSmallDevice).toBe(false)
    })

    afterEach(() => {
      viewport.reset()
    })
  })

  describe("with 'fixed' or 'sticky' class in component's tag", () => {
    it("should have 'fixed' class in component's tag when 'fixed' behavior given", () => {
      component.behavior = "fixed";
      component.ngOnInit();
      fixture.detectChanges();
      const sideMenuComponentDom: HTMLElement = fixture.debugElement.nativeElement;
      expect(sideMenuComponentDom.classList).toContain("fixed")
    })

    it("should have 'sticky' class in component's tag when 'sticky' behavior given", () => {
      component.behavior = "sticky";
      component.ngOnInit();
      fixture.detectChanges();
      const sideMenuComponentDom: HTMLElement = fixture.debugElement.nativeElement;
      expect(sideMenuComponentDom.classList).toContain("sticky")
    })
  })

  describe("orientation tests", () => {
    it("should have 'left' class in component's tag when 'left' direction given", () => {
      component.direction = "left";
      component.ngOnInit();
      fixture.detectChanges();
      const sideMenuComponentDom: HTMLElement = fixture.debugElement.nativeElement;
      expect(sideMenuComponentDom.classList).toContain("left")
    })

    it("should have 'right' class in component's tag when 'right' direction given", () => {
      component.direction = "right";
      component.ngOnInit();
      fixture.detectChanges();
      const sideMenuComponentDom: HTMLElement = fixture.debugElement.nativeElement;
      expect(sideMenuComponentDom.classList).toContain("right")
    })
  })

  describe("displaySideMenu tests", () => {
    it("should be displayed in DOM when given false", () => {
      component.displaySideMenu = false;
      component.ngOnInit();
      fixture.detectChanges();
      const mobileResponsiveSidemenu = fixture.debugElement.query(By.css("div#side-menu-container"));
      expect(mobileResponsiveSidemenu).toBeTruthy()
    })
    it("should be displayed in DOM when given true", () => {
      component.displaySideMenu = true;
      component.ngOnInit();
      fixture.detectChanges();

      const mobileResponsiveSidemenu = fixture.debugElement.query(By.css("div#side-menu-container"));
      expect(mobileResponsiveSidemenu).toBeTruthy()
    })
    it("shouldn't be displayed in DOM when given no value", () => {
      component.ngOnInit();
      fixture.detectChanges();

      const mobileResponsiveSidemenu = fixture.debugElement.query(By.css("div#side-menu-container"));
      expect(mobileResponsiveSidemenu).not.toBeTruthy()
    })
  })

  describe("backdrop behavior", () => {
    it("should not be shown when displaySideMenu is false", () => {
      viewport.set("mobile")
      component.displaySideMenu = false;
      component.behavior = "fixed";
      component.ngOnInit();
      fixture.detectChanges();
      const backdrop: HTMLElement = fixture.debugElement.query(By.css("#side-menu-backdrop")).nativeElement;
      expect(backdrop.classList).not.toContain("shown");
    })


    describe("with displayed always true", () => {
      beforeEach(() => {
        component.displaySideMenu = true;
      })

      it("should be displayed on mobile in reactive behavior", () => {
        viewport.set("mobile")
        component.behavior = "reactive";
        component.ngOnInit();
        fixture.detectChanges();
        const mobileResponsiveSidemenu = fixture.debugElement.query(By.css("#side-menu-backdrop"));
        expect(mobileResponsiveSidemenu).toBeTruthy()
      })

      it("shouldn't be displayed on screen in reactive behavior", () => {
        viewport.set("screen")
        component.behavior = "reactive";
        component.ngOnInit();
        fixture.detectChanges();
        const mobileResponsiveSidemenu = fixture.debugElement.query(By.css("#side-menu-backdrop"));
        expect(mobileResponsiveSidemenu).not.toBeTruthy()
      })


      it("should be displayed when fixed behavior on small screen", () => {
        component.behavior = "fixed";
        component.ngOnInit();
        fixture.detectChanges();
        const mobileResponsiveSidemenu = fixture.debugElement.query(By.css("#side-menu-backdrop"));
        expect(mobileResponsiveSidemenu).toBeTruthy()
      })
    })

    afterEach(() => {
      viewport.reset()
    })
  })

  it('should slide when it is opened or closed, not when it is first displayed', () => {
    const menu = TestBed.createComponent(SideMenuComponent);
    const container = () => menu.debugElement.query(By.css("#side-menu-container")).nativeElement as HTMLElement;
    menu.componentRef.setInput('displaySideMenu', true);
    menu.detectChanges();
    expect(container().classList).not.toContain('toggled');
    menu.componentRef.setInput('displaySideMenu', false);
    menu.detectChanges();
    expect(container().classList).toContain('toggled');
  });

  it('should emit displaySideMenuEvent', () => {
    component.behavior = "fixed";
    component.ngOnInit();
    fixture.detectChanges();

    vi.spyOn(component.displaySideMenuChange, 'emit');
    component.displaySideMenuEvent()

    expect(component.displaySideMenuChange.emit).toHaveBeenCalled();
  });

});
