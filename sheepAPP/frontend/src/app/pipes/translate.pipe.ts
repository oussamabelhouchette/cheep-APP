import { Pipe, PipeTransform, inject, OnDestroy } from '@angular/core';
import { TranslationService } from '../services/translation.service';
import { Subscription } from 'rxjs';

@Pipe({
  name: 'translate',
  standalone: true,
  pure: false // Make it impure so it updates when language changes
})
export class TranslatePipe implements PipeTransform, OnDestroy {
  private translationService = inject(TranslationService);
  private subscription?: Subscription;

  transform(key: string, params?: Record<string, string>): string {
    // Subscribe to language changes to trigger pipe updates
    if (!this.subscription) {
      this.subscription = this.translationService.currentLanguage$.subscribe(() => {
        // This will trigger change detection
      });
    }
    return this.translationService.translate(key, params);
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}
