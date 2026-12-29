import { A11yModule } from '@angular/cdk/a11y';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SideMenuComponent } from './side-menu.component';
import { By } from '@angular/platform-browser';

/** Gives the window the size of a device, as the component asks for it. */
const viewport = {
  set: (device: 'mobile' | 'screen') => vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: device === 'mobile' } as MediaQueryList),
  reset: () => vi.restoreAllMocks()
};

describe('SideMenuComponent', () => {
  let component: SideMenuComponent;
  let fixture: ComponentFixture<SideMenuComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [A11yModule],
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

    it("should have 'sticky' on desktop (>=1024)", () => {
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

  describe('with the keyboard', () => {
    let menu: ComponentFixture<SideMenuComponent>;
    let opener: HTMLButtonElement;

    const container = () => menu.debugElement.query(By.css('#side-menu-container')).nativeElement as HTMLElement;
    const show = async (displayed: boolean) => {
      menu.componentRef.setInput('displaySideMenu', displayed);
      menu.detectChanges();
      await new Promise(resolve => setTimeout(resolve));
    };
    const start = async (behavior: 'fixed' | 'reactive', displayed: boolean) => {
      menu.componentRef.setInput('behavior', behavior);
      await show(displayed);
      opener.focus();
    };
    const escape = () => container().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    beforeEach(() => {
      opener = document.body.appendChild(document.createElement('button'));
      menu = TestBed.createComponent(SideMenuComponent);
    });

    afterEach(() => {
      opener.remove();
      viewport.reset();
    });

    it('should take the focus when it opens over the page, and give it back', async () => {
      await start('fixed', false);
      await show(true);
      expect(document.activeElement).toBe(container());
      await show(false);
      expect(document.activeElement).toBe(opener);
    });

    it('should leave the focus where something else took it', async () => {
      await start('fixed', false);
      await show(true);
      const other = document.body.appendChild(document.createElement('button'));
      const closed = show(false);
      other.focus();
      await closed;
      expect(document.activeElement).toBe(other);
      other.remove();
    });

    it('should close with Escape, only when it is open over the page', async () => {
      await start('fixed', false);
      vi.spyOn(menu.componentInstance.displaySideMenuChange, 'emit');
      escape();
      expect(menu.componentInstance.displaySideMenuChange.emit).not.toHaveBeenCalled();
      await show(true);
      escape();
      expect(menu.componentInstance.displaySideMenuChange.emit).toHaveBeenCalledOnce();
    });

    it('should not touch the focus beside the page, until the window gets small', async () => {
      viewport.set('screen');
      await start('reactive', false);
      await show(true);
      expect(document.activeElement).toBe(opener);
      vi.spyOn(menu.componentInstance.displaySideMenuChange, 'emit');
      escape();
      expect(menu.componentInstance.displaySideMenuChange.emit).not.toHaveBeenCalled();

      viewport.reset();
      viewport.set('mobile');
      window.dispatchEvent(new Event('resize'));
      menu.detectChanges();
      await new Promise(resolve => setTimeout(resolve));
      expect(document.activeElement).toBe(container());
    });

    it('should not change with the window when its behavior is given', async () => {
      await start('fixed', true);
      viewport.set('screen');
      window.dispatchEvent(new Event('resize'));
      menu.detectChanges();
      expect(menu.nativeElement.classList).toContain('fixed');
    });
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
