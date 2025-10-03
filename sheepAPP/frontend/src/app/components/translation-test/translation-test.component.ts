import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslationService } from '../../services/translation.service';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { TranslateDirective } from '../../directives/translate.directive';

@Component({
  selector: 'app-translation-test',
  standalone: true,
  imports: [CommonModule, TranslatePipe, TranslateDirective],
  template: `
    <div style="position: fixed; top: 10px; left: 10px; background: #f0f0f0; padding: 10px; border: 1px solid #ccc; z-index: 9999; max-width: 300px;">
      <h4>Translation Test</h4>
      <p><strong>Current Language:</strong> {{ translationService.getCurrentLanguage() }}</p>
      <p><strong>Is RTL:</strong> {{ translationService.isRTL }}</p>
      
      <h5>Pipe Test:</h5>
      <p>Animals: {{ 'nav.animals' | translate }}</p>
      <p>Births: {{ 'nav.births' | translate }}</p>
      
      <h5>Directive Test:</h5>
      <p translate="nav.animal-types"></p>
      
      <button (click)="toggleLanguage()" style="margin-top: 10px; padding: 5px 10px;">
        Switch to {{ translationService.getCurrentLanguage() === 'en' ? 'Arabic' : 'English' }}
      </button>
    </div>
  `
})
export class TranslationTestComponent {
  public translationService = inject(TranslationService);

  toggleLanguage() {
    const currentLang = this.translationService.getCurrentLanguage();
    const newLang = currentLang === 'en' ? 'ar' : 'en';
    this.translationService.setLanguage(newLang);
  }
}
