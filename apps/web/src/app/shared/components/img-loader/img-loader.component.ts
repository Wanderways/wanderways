import { Component, Input, HostBinding, ElementRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';

@Component({
  standalone: true,
  selector: 'img-loader',
  templateUrl: 'img-loader.component.html',
  styleUrls: ['img-loader.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    '[class.loaded]': 'imageLoaded'
  }
})

export class ImgLoaderComponent {
  @Input() set src(src: string) {
    this.currentSrc = src;
    this.smallBackgroundImage = `url("${this.generateSmallUrl(src)}")`;
    this.full_img.nativeElement.addEventListener("load", () => { this.imageLoaded = true });
  }
  get src(): string {
    return this.currentSrc;
  }
  @Input() srcset = "";
  @Input() alt = "";

  @ViewChild("full_img", { static: true }) full_img!: ElementRef<HTMLImageElement>;

  @HostBinding('style.backgroundImage')
  smallBackgroundImage = '';

  imageLoaded = false;

  private currentSrc = '';

  /**
   * Take an url such as /assets/test.jpg and returns /assets/small-test.jpg
   * @param imgUrl The image url
   * @returns the transformed image url
   */
  private generateSmallUrl(imgUrl: string): string {
    return imgUrl.replace(/(S|M|L|XL)\.(jpg|jpeg|png|webp)/, "XS.$2")
  }
}
