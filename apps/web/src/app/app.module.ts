import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatRippleModule } from '@angular/material/core';
import { MatDialogModule as MatDialogModule } from '@angular/material/dialog';
import { MatSelectModule as MatSelectModule } from '@angular/material/select';
import { CoreModule } from './core/core.module';
import { provideHttpClient, withInterceptors, withXhr } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';
import { LayoutModule } from './shared/layout/layout.module';
import { readPageData } from './page-data';

const matModules = [
  MatRippleModule,
  MatDialogModule,
  MatSelectModule
]


@NgModule({
  declarations: [
    AppComponent,
  ],
  imports: [
    LayoutModule,
    CoreModule,
    BrowserModule,
    BrowserAnimationsModule,
    AppRoutingModule,
    ReactiveFormsModule,
    ...matModules,
  ],
  providers: [provideHttpClient(withXhr(), withInterceptors([readPageData]))],
  bootstrap: [AppComponent]
})
export class AppModule { }
