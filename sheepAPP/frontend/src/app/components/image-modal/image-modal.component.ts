import { Component, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslationService } from '../../services/translation.service';
import { TranslatePipe } from '../../pipes/translate.pipe';

export interface ImageModalData {
  images: string[];
  title: string;
  animalBarcode: string;
  isProcessing?: boolean;
  readyCount?: number;
  totalCount?: number;
}

@Component({
  selector: 'app-image-modal',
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
    <div class="image-modal-container">
      <mat-toolbar color="primary" class="modal-header">
        <span class="modal-title">{{ data.title }}</span>
        <span class="spacer"></span>
        <span class="barcode-info">{{ data.animalBarcode }}</span>
        <button mat-icon-button (click)="close()" matTooltip="{{ 'common.close' | translate }}">
          <mat-icon>close</mat-icon>
        </button>
      </mat-toolbar>

      <div class="modal-content">
        <div *ngIf="data.images && data.images.length > 0; else noImages" class="image-gallery">
          <div class="image-grid">
            <div *ngFor="let image of data.images; let i = index" class="image-item" [class.loading-placeholder]="image === '__LOADING__'">
              <div *ngIf="image === '__LOADING__'" class="loading-image-container">
                <mat-icon class="spinning">sync</mat-icon>
                <span class="loading-text">Processing...</span>
              </div>
              <img *ngIf="image !== '__LOADING__'" 
                   [src]="getImageUrl(image)" 
                   [alt]="'Image ' + (i + 1)"
                   class="gallery-image"
                   (click)="openFullscreen(image)"
                   (error)="onImageError($event)">
              <div *ngIf="image !== '__LOADING__'" class="image-overlay">
                <button mat-icon-button 
                        class="zoom-button"
                        (click)="openFullscreen(image)"
                        matTooltip="{{ 'images.zoom' | translate }}">
                  <mat-icon>zoom_in</mat-icon>
                </button>
              </div>
            </div>
          </div>
        </div>

        <ng-template #noImages>
          <div class="no-images-container">
            <mat-icon class="no-images-icon">image_not_supported</mat-icon>
            <h3>{{ 'images.no-images' | translate }}</h3>
            <p>{{ 'images.no-images-desc' | translate }}</p>
          </div>
        </ng-template>
      </div>

      <div class="modal-footer" *ngIf="data.images && data.images.length > 0">
        <div class="image-counter">
          <span *ngIf="data.isProcessing && data.readyCount !== undefined && data.totalCount !== undefined">
            Showing {{ data.readyCount }} of {{ data.totalCount }} images 
            <span class="processing-indicator">
              <mat-icon class="spinning-small">sync</mat-icon>
              {{ data.totalCount - data.readyCount }} processing...
            </span>
          </span>
          <span *ngIf="!data.isProcessing || !data.readyCount">
            {{ 'images.showing' | translate }} {{ getReadyImageCount() }} {{ 'images.images' | translate }}
          </span>
        </div>
        <button mat-button (click)="close()">
          <mat-icon>close</mat-icon>
          {{ 'common.close' | translate }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .image-modal-container {
      max-width: 90vw;
      max-height: 90vh;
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

    .image-gallery {
      width: 100%;
    }

    .image-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 24px;
      padding: 16px 0;
    }

    .image-item {
      position: relative;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      transition: transform 0.2s ease;
    }

    .image-item:hover {
      transform: translateY(-4px);
    }

    .gallery-image {
      width: 100%;
      height: 250px;
      object-fit: cover;
      cursor: pointer;
      transition: transform 0.2s ease;
    }

    .gallery-image:hover {
      transform: scale(1.05);
    }

    .image-overlay {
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

    .image-item:hover .image-overlay {
      opacity: 1;
    }

    .zoom-button {
      color: white;
      background-color: rgba(255, 255, 255, 0.2);
    }

    .zoom-button:hover {
      background-color: rgba(255, 255, 255, 0.3);
    }

    .no-images-container {
      text-align: center;
      padding: 60px 20px;
      color: #666;
    }

    .no-images-icon {
      font-size: 80px;
      width: 80px;
      height: 80px;
      margin-bottom: 24px;
      color: #ccc;
    }

    .no-images-container h3 {
      margin: 16px 0 8px 0;
      color: #333;
    }

    .no-images-container p {
      color: #666;
      margin: 0;
    }

    .modal-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 24px;
      border-top: 1px solid #e0e0e0;
      background-color: #f5f5f5;
    }

    .image-counter {
      color: #666;
      font-size: 0.9rem;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    
    .processing-indicator {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      color: #2196f3;
      margin-left: 8px;
    }
    
    .spinning-small {
      animation: spin 1.5s linear infinite;
      font-size: 16px;
      width: 16px;
      height: 16px;
    }
    
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    
    .loading-image-container {
      width: 100%;
      height: 250px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background-color: #f5f5f5;
      border: 2px dashed #ccc;
      border-radius: 12px;
      color: #666;
    }
    
    .loading-image-container mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #2196f3;
      margin-bottom: 12px;
    }
    
    .loading-text {
      font-size: 0.9rem;
      color: #666;
    }
    
    .loading-placeholder {
      opacity: 0.7;
    }

    @media (max-width: 768px) {
      .image-modal-container {
        max-width: 95vw;
        max-height: 95vh;
      }

      .image-grid {
        grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
        gap: 16px;
      }

      .gallery-image {
        height: 200px;
      }

      .modal-header {
        padding: 0 12px;
      }

      .modal-content {
        padding: 16px;
      }

      .modal-footer {
        padding: 12px 16px;
      }
    }
  `]
})
export class ImageModalComponent {
  public translationService = inject(TranslationService);

  constructor(
    public dialogRef: MatDialogRef<ImageModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ImageModalData
  ) {}

  getImageUrl(imagePath: string): string {
    if (imagePath === '__LOADING__') {
      return '';
    }
    // Convert thumbnail path to medium size path
    const mediumPath = imagePath.replace('_thumbnail.jpg', '_medium.jpg');
    return `http://localhost:8080/uploads/${mediumPath}`;
  }

  getOriginalImageUrl(imagePath: string): string {
    if (imagePath === '__LOADING__') {
      return '';
    }
    // Convert thumbnail path to original size path
    const originalPath = imagePath.replace('_thumbnail.jpg', '_original');
    return `http://localhost:8080/uploads/${originalPath}`;
  }

  openFullscreen(imagePath: string) {
    if (imagePath === '__LOADING__') {
      return; // Don't open loading placeholders
    }
    // Open original size image in new tab
    const fullImageUrl = this.getOriginalImageUrl(imagePath);
    window.open(fullImageUrl, '_blank');
  }

  onImageError(event: any) {
    // Handle image loading errors
    console.error('Failed to load image:', event.target.src);
    event.target.style.display = 'none';
  }
  
  getReadyImageCount(): number {
    return this.data.images.filter(img => img !== '__LOADING__').length;
  }

  close() {
    this.dialogRef.close();
  }
}
