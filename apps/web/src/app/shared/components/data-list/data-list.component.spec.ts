import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComponentsModule } from '../components.module';
import { DataListComponent } from './data-list.component';

const territory = (id: string) => ({ id, name: `Name ${id}`, answers: [`Name ${id}`], areas: [id] });
const territories = ['KE', 'FR', 'DZ', 'IT'].map(territory);
const sectors = [{ id: 'AFRICA', name: 'Africa', territories: ['KE', 'DZ'] }, { id: 'EUROPE', name: 'Europe', territories: ['FR', 'IT'] }];

describe('DataListComponent', () => {
  let fixture: ComponentFixture<DataListComponent>;
  let page: HTMLElement;

  const set = (inputs: Partial<DataListComponent>) => {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  };
  const texts = (selector: string) => [...page.querySelectorAll(selector)].map(element => element.textContent!.trim().replace(/\s+/g, ' '));
  const lines = () => texts('app-sector-line');
  const names = () => texts('.col-name').slice(1);
  const click = (sector: string) => {
    [...page.querySelectorAll('button')].find(button => button.textContent!.includes(sector))!.click();
    fixture.detectChanges();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [ComponentsModule] });
    fixture = TestBed.createComponent(DataListComponent);
    page = fixture.nativeElement;
    set({ territories, inGame: true });
  });

  it('should show every territory of a map without sectors, the missing ones as blank rows', () => {
    set({ found: ['FR'], selected: territories[1] });
    expect(lines()).toEqual([]);
    expect(names()).toEqual(['--', 'Name FR', '--', '--']);
  });

  it('should start with a line for each sector, all closed', () => {
    set({ sectors });
    expect(lines()).toEqual(['Africa 0 / 2', 'Europe 0 / 2']);
    expect(names()).toEqual([]);
  });

  it('should open the sector of the territory just found, and close the other', () => {
    set({ sectors });
    set({ found: ['DZ'], selected: territories[2] });
    expect(lines()).toEqual(['Africa 1 / 2', 'Europe 0 / 2']);
    expect(names()).toEqual(['--', 'Name DZ']);
    set({ found: ['DZ', 'FR'], selected: territories[1] });
    expect(names()).toEqual(['Name FR', '--']);
    expect(page.querySelector('.complete')).toBeNull();
    set({ found: ['DZ', 'FR', 'IT'], selected: territories[3] });
    expect(texts('.complete')).toEqual(['2 / 2']);
  });

  it('should open and close a sector with a click, one at a time', () => {
    set({ sectors });
    click('Africa');
    expect(names()).toEqual(['--', '--']);
    click('Europe');
    expect([...page.querySelectorAll('button')].map(button => button.getAttribute('aria-expanded'))).toEqual(['false', 'true']);
    click('Europe');
    expect(names()).toEqual([]);
  });

  it('should close everything when a new game starts, even if nothing was found', () => {
    set({ sectors });
    click('Africa');
    set({ found: [] });
    expect(names()).toEqual([]);
  });
});
