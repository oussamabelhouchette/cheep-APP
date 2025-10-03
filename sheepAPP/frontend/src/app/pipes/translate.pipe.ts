import { Pipe, PipeTransform, inject, OnDestroy } from '@angular/core';
import { TranslationService } from '../services/translation.service';
import { Subscription } from 'rxjs';

@Pipe({
  name: 'translate',
  standalone: true,
  pure: false // Make it impure to react to language changes
})
export class TranslatePipe implements PipeTransform, OnDestroy {
  private translationService = inject(TranslationService);
  private subscription?: Subscription;
  private lastKey = '';
  private lastParams = '';
  private lastLang = '';
  private lastResult = '';

  transform(key: string, params?: Record<string, string>): string {
    const currentLang = this.translationService.getCurrentLanguage();
    const paramsStr = params ? JSON.stringify(params) : '';
    
    // Subscribe to language changes to trigger updates
    if (!this.subscription) {
      this.subscription = this.translationService.currentLanguage$.subscribe(() => {
        // This will trigger change detection
      });
    }
    
    // Return cached result if nothing changed
    if (this.lastKey === key && this.lastParams === paramsStr && this.lastLang === currentLang) {
      return this.lastResult;
    }
    
    // Update cache
    this.lastKey = key;
    this.lastParams = paramsStr;
    this.lastLang = currentLang;
    this.lastResult = this.translationService.translate(key, params);
    
    return this.lastResult;
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}
