import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { ComponentsModule } from 'src/app/shared/components/components.module';
import { AboutComponent } from './about.component';

describe('AboutComponent', () => {
  it('should tell visitors how the audience is measured and where to report mistakes', () => {
    TestBed.configureTestingModule({ declarations: [AboutComponent], imports: [ComponentsModule, RouterTestingModule] });
    const fixture = TestBed.createComponent(AboutComponent);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;

    expect(page.textContent).toContain('Cloudflare Web Analytics');
    expect(page.querySelector('a[href="https://github.com/Wanderways/wanderways/issues"]')).not.toBeNull();
    expect(page.querySelector('a[href="/credits"]')).not.toBeNull();
    expect(page.querySelector('app-map-disclaimer a[href="https://unstats.un.org/unsd/methodology/m49/"]')).not.toBeNull();
  });
});
