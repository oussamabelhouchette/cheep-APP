import { Directive, ElementRef, Input, OnInit, OnDestroy, inject } from '@angular/core';
import { TranslationService } from '../services/translation.service';
import { Subscription } from 'rxjs';

@Directive({
  selector: '[translate]',
  standalone: true
})
export class TranslateDirective implements OnInit, OnDestroy {
  @Input('translate') key!: string;
  @Input() translateParams?: Record<string, string>;

  private elementRef = inject(ElementRef);
  private translationService = inject(TranslationService);
  private subscription?: Subscription;

  ngOnInit() {
    this.updateTranslation();
    
    // Subscribe to language changes
    this.subscription = this.translationService.currentLanguage$.subscribe(() => {
      this.updateTranslation();
    });
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  private updateTranslation() {
    if (this.key) {
      const translation = this.translationService.translate(this.key, this.translateParams);
      this.elementRef.nativeElement.textContent = translation;
    }
  }
}
