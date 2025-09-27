import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslationService } from '../../services/translation.service';
import { TranslatePipe } from '../../pipes/translate.pipe';

@Component({
  selector: 'app-debug-translations',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  template: `
    <div style="position: fixed; top: 10px; left: 10px; background: yellow; padding: 10px; z-index: 9999;">
      <p>Current Language: {{ translationService.getCurrentLanguage() }}</p>
      <p>Animals (EN): {{ 'nav.animals' | translate }}</p>
      <p>Animals (AR): {{ 'nav.animals' | translate }}</p>
      <p>Is RTL: {{ translationService.isRTL }}</p>
    </div>
  `
})
export class DebugTranslationsComponent {
  public translationService = inject(TranslationService);
}
