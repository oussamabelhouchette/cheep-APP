import { Component, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslationService } from '../../services/translation.service';
import { TranslatePipe } from '../../pipes/translate.pipe';

export interface DefaultImageSelectorData {
  images: string[];
  currentDefault: string;
  animalBarcode: string;
}

@Component({
  selector: 'app-default-image-selector',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatToolbarModule,
    MatTooltipModule,
    TranslatePipe
  ],
  template: `
    <div class="selector-modal-container">
      <mat-toolbar color="primary" class="modal-header">
        <span class="modal-title">{{ 'images.select-default' | translate }}</span>
        <span class="spacer"></span>
        <span class="barcode-info">{{ data.animalBarcode }}</span>
        <button mat-icon-button (click)="close()" matTooltip="{{ 'common.close' | translate }}">
          <mat-icon>close</mat-icon>
        </button>
      </mat-toolbar>

      <div class="modal-content">
        <div class="instructions">
          <p>{{ 'images.select-default-desc' | translate }}</p>
        </div>

        <div *ngIf="data.images && data.images.length > 0" class="image-selection-grid">
          <div *ngFor="let image of data.images; let i = index" 
               class="image-selection-item"
               [class.selected]="selectedImage === image"
               (click)="selectImage(image)">
            <img [src]="getImageUrl(image)" 
                 [alt]="'Image ' + (i + 1)"
                 class="selection-image">
            <div class="selection-overlay">
              <div class="selection-indicator" *ngIf="selectedImage === image">
                <mat-icon>check_circle</mat-icon>
              </div>
              <div class="default-badge" *ngIf="image === data.currentDefault">
                {{ 'images.current-default' | translate }}
              </div>
            </div>
          </div>
        </div>

        <div *ngIf="!data.images || data.images.length === 0" class="no-images">
          <mat-icon class="no-images-icon">image_not_supported</mat-icon>
          <p>{{ 'images.no-images' | translate }}</p>
        </div>
      </div>

      <div class="modal-footer" *ngIf="data.images && data.images.length > 0">
        <div class="selection-info">
          {{ 'images.selected' | translate }}: {{ selectedImage ? getImageNumber(selectedImage) : ('images.none' | translate) }}
        </div>
        <div class="footer-actions">
          <button mat-button (click)="close()">
            {{ 'common.cancel' | translate }}
          </button>
          <button mat-raised-button 
                  color="primary" 
                  (click)="saveSelection()"
                  [disabled]="!selectedImage">
            <mat-icon>save</mat-icon>
            {{ 'images.set-as-default' | translate }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .selector-modal-container {
      max-width: 80vw;
      max-height: 80vh;
      display: flex;
      flex-direction: column;
    }

    .modal-header {
      display: flex;
      align-items: center;
      padding: 0 16px;
      min-height: 64px;
    }

    .modal-title {
      font-size: 1.2rem;
      font-weight: 500;
    }

    .barcode-info {
      font-family: 'Courier New', monospace;
      background-color: rgba(255, 255, 255, 0.2);
      padding: 4px 8px;
      border-radius: 4px;
      margin-right: 16px;
    }

    .spacer {
      flex: 1 1 auto;
    }

    .modal-content {
      flex: 1;
      overflow-y: auto;
      padding: 24px;
    }

    .instructions {
      margin-bottom: 24px;
      padding: 16px;
      background-color: #f5f5f5;
      border-radius: 8px;
      border-left: 4px solid #3f51b5;
    }

    .instructions p {
      margin: 0;
      color: #333;
      font-size: 0.95rem;
    }

    .image-selection-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 16px;
      padding: 16px 0;
    }

    .image-selection-item {
      position: relative;
      border-radius: 12px;
      overflow: hidden;
      cursor: pointer;
      transition: all 0.2s ease;
      border: 3px solid transparent;
    }

    .image-selection-item:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
    }

    .image-selection-item.selected {
      border-color: #3f51b5;
      box-shadow: 0 0 0 2px rgba(63, 81, 181, 0.2);
    }

    .selection-image {
      width: 100%;
      height: 150px;
      object-fit: cover;
    }

    .selection-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 0.2s ease;
    }

    .image-selection-item:hover .selection-overlay,
    .image-selection-item.selected .selection-overlay {
      opacity: 1;
    }

    .selection-indicator {
      color: white;
      font-size: 24px;
    }

    .default-badge {
      position: absolute;
      top: 8px;
      right: 8px;
      background-color: #ff9800;
      color: white;
      padding: 4px 8px;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 500;
    }

    .no-images {
      text-align: center;
      padding: 60px 20px;
      color: #666;
    }

    .no-images-icon {
      font-size: 60px;
      width: 60px;
      height: 60px;
      margin-bottom: 16px;
      color: #ccc;
    }

    .modal-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 24px;
      border-top: 1px solid #e0e0e0;
      background-color: #f5f5f5;
    }

    .selection-info {
      color: #666;
      font-size: 0.9rem;
    }

    .footer-actions {
      display: flex;
      gap: 12px;
    }

    @media (max-width: 768px) {
      .selector-modal-container {
        max-width: 95vw;
        max-height: 95vh;
      }

      .image-selection-grid {
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: 12px;
      }

      .selection-image {
        height: 120px;
      }

      .modal-header {
        padding: 0 12px;
      }

      .modal-content {
        padding: 16px;
      }

      .modal-footer {
        padding: 12px 16px;
        flex-direction: column;
        gap: 12px;
        align-items: stretch;
      }

      .footer-actions {
        justify-content: center;
      }
    }
  `]
})
export class DefaultImageSelectorComponent {
  public translationService = inject(TranslationService);
  selectedImage: string | null = null;

  constructor(
    public dialogRef: MatDialogRef<DefaultImageSelectorComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DefaultImageSelectorData
  ) {
    // Initialize with current default
    this.selectedImage = data.currentDefault;
  }

  getImageUrl(imagePath: string): string {
    // Show thumbnail images for selection
    return `http://localhost:8080/uploads/${imagePath}`;
  }

  selectImage(image: string) {
    this.selectedImage = image;
  }

  getImageNumber(image: string): string {
    const index = this.data.images.indexOf(image);
    return `${index + 1}`;
  }

  saveSelection() {
    if (this.selectedImage) {
      this.dialogRef.close(this.selectedImage);
    }
  }

  close() {
    this.dialogRef.close();
  }
}
