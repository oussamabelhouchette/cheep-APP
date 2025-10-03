import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslationService, SupportedLanguage } from '../../services/translation.service';

@Component({
  selector: 'app-language-selector',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatTooltipModule
  ],
  template: `
    <button mat-icon-button [matMenuTriggerFor]="languageMenu" 
            matTooltip="{{ translationService.translate('language.select') }}">
      <mat-icon>language</mat-icon>
    </button>
    
    <mat-menu #languageMenu="matMenu">
      <button mat-menu-item 
              *ngFor="let lang of supportedLanguages; trackBy: trackByLang"
              (click)="onLanguageClick(lang.code)"
              [class.selected]="translationService.getCurrentLanguage() === lang.code">
        <mat-icon *ngIf="translationService.getCurrentLanguage() === lang.code">check</mat-icon>
        <span>{{ lang.name }}</span>
      </button>
    </mat-menu>
  `,
  styles: [`
    .selected {
      background-color: rgba(0, 0, 0, 0.04);
    }
    
    button[mat-menu-item] {
      display: flex;
      align-items: center;
      gap: 8px;
    }
  `]
})
export class LanguageSelectorComponent {
  public translationService = inject(TranslationService);
  
  public get supportedLanguages() {
    const languages = this.translationService.getSupportedLanguages();
    console.log('Supported languages:', languages);
    return languages;
  }

  public trackByLang(index: number, lang: any): string {
    return lang.code;
  }

  public onLanguageClick(language: SupportedLanguage): void {
    console.log('Menu item clicked, language:', language);
    this.changeLanguage(language);
  }

  public changeLanguage(language: SupportedLanguage): void {
    console.log('Language selector: Changing language to:', language);
    this.translationService.setLanguage(language);
    console.log('Language selector: Language changed successfully');
  }
}
