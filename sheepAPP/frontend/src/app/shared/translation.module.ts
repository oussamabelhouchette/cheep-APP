import { NgModule } from '@angular/core';
import { TranslatePipe } from '../pipes/translate.pipe';
import { TranslateDirective } from '../directives/translate.directive';
import { TranslationService } from '../services/translation.service';

@NgModule({
  declarations: [
    TranslatePipe,
    TranslateDirective
  ],
  providers: [
    TranslationService
  ],
  exports: [
    TranslatePipe,
    TranslateDirective
  ]
})
export class TranslationModule { }
