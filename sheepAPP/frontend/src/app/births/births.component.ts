import { Component, inject, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { Birth, BirthCreateRequest } from '../models/birth';
import { AnimalType } from '../models/animal-type';
import { BirthService } from '../services/birth.service';
import { AnimalTypeService } from '../services/animal-type.service';
import { TranslationService } from '../services/translation.service';
import { TranslatePipe } from '../pipes/translate.pipe';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ImageModalComponent, ImageModalData } from '../components/image-modal/image-modal.component';
import { DefaultImageSelectorComponent, DefaultImageSelectorData } from '../components/default-image-selector/default-image-selector.component';

@Component({
  selector: 'app-births',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatRadioModule,
    MatExpansionModule,
    MatTooltipModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSnackBarModule,
    TranslatePipe
  ],
  templateUrl: './births.component.html',
  styleUrl: './births.component.css'
})
export class BirthsComponent {
  private birthService = inject(BirthService);
  private animalTypeService = inject(AnimalTypeService);
  public translationService = inject(TranslationService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  births: Birth[] = [];
  animalTypes: AnimalType[] = [];
  form: BirthCreateRequest = {
    birthDate: '',
    images: [],
    animalType: '',
    animalAge: 0, // Will be calculated automatically
    animalGender: 'Female',
    animalWeight: 0,
    animalHealthStatus: 'Healthy'
  };
  selectedId: number | null = null;
  displayedColumns: string[] = ['id', 'birthDate', 'animalBarcode', 'images', 'actions'];
  @ViewChild('fileInput') fileInputRef!: ElementRef<HTMLInputElement>;
  imagePreviews: { file: File; preview: string; thumbnail: string; isDefault: boolean }[] = [];
  defaultImageIndex: number = 0;
  processingBirths: Set<number> = new Set(); // Track births with images being processed
  expectedImageCounts: Map<number, number> = new Map(); // Track expected image count per birth

  ngOnInit() {
    this.load();
    this.loadAnimalTypes();
  }

  load() {
    this.birthService.getAll().subscribe({
      next: (data) => {
        this.births = data;
        // Debug: log to see if data is loaded correctly
        console.log('Loaded births:', data.length);
      },
      error: (error) => {
        console.error('Error loading births:', error);
      }
    });
  }

  loadAnimalTypes() {
    this.animalTypeService.getAll().subscribe(data => (this.animalTypes = data));
  }

  reset() {
    this.form = {
      birthDate: '',
      images: [],
      animalType: '',
      animalAge: 0, // Will be calculated automatically
      animalGender: 'Female',
      animalWeight: 0,
      animalHealthStatus: 'Healthy'
    };
    this.selectedId = null;
    this.imagePreviews = [];
    this.defaultImageIndex = 0;
    
    // Reset file input to allow selecting the same files again
    // Use setTimeout to ensure ViewChild is available
    setTimeout(() => {
      if (this.fileInputRef?.nativeElement) {
        this.fileInputRef.nativeElement.value = '';
      }
    }, 0);
  }

  save() {
    // Calculate age based on birth date
    if (this.form.birthDate) {
      const birthDate = new Date(this.form.birthDate);
      const today = new Date();
      const ageInYears = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      
      // If the birth month hasn't occurred this year, subtract 1
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        this.form.animalAge = Math.max(0, ageInYears - 1);
      } else {
        this.form.animalAge = Math.max(0, ageInYears);
      }
    }
    
    // Check if there are images to upload
    if (this.form.images && this.form.images.length > 0) {
      const imageCount = this.form.images.length;
      this.birthService.createWithImages(this.form, this.form.images, this.defaultImageIndex).subscribe({
        next: (birth) => {
          // Mark as processing if images were uploaded
          if (birth.id) {
            this.processingBirths.add(birth.id);
            this.expectedImageCounts.set(birth.id, imageCount); // Store expected count
          }
          // Reset form and file input before showing notification
          this.reset();
          this.load();
          
          // Show notification about background processing
          this.snackBar.open(
            `✓ Birth record created successfully! ${imageCount} image(s) are being processed in the background and will appear shortly.`,
            'OK',
            {
              duration: 5000,
              horizontalPosition: 'center',
              verticalPosition: 'top',
              panelClass: ['success-snackbar']
            }
          );
          
          // Poll for image processing completion
          if (birth.id) {
            this.pollForImageProcessing(birth.id);
          }
        },
        error: (error) => {
          console.error('Error creating birth:', error);
          this.snackBar.open(
            'Error creating birth record. Please try again.',
            'Close',
            {
              duration: 5000,
              horizontalPosition: 'center',
              verticalPosition: 'top',
              panelClass: ['error-snackbar']
            }
          );
        }
      });
    } else {
      this.birthService.create(this.form).subscribe({
        next: () => {
          this.reset();
          this.load();
          this.snackBar.open(
            '✓ Birth record created successfully!',
            'OK',
            {
              duration: 3000,
              horizontalPosition: 'center',
              verticalPosition: 'top',
              panelClass: ['success-snackbar']
            }
          );
        },
        error: () => {
          this.snackBar.open(
            'Error creating birth record. Please try again.',
            'Close',
            {
              duration: 5000,
              horizontalPosition: 'center',
              verticalPosition: 'top',
              panelClass: ['error-snackbar']
            }
          );
        }
      });
    }
  }
  
  private pollForImageProcessing(birthId: number, attempts: number = 0, maxAttempts: number = 30) {
    // Poll every 2 seconds for up to 60 seconds (30 attempts * 2s)
    if (attempts >= maxAttempts) {
      this.processingBirths.delete(birthId);
      this.load(); // Final refresh
      return;
    }
    
    setTimeout(() => {
      this.birthService.get(birthId).subscribe({
        next: (birth) => {
          // Check if images have been processed
          let imagesReady = false;
          
          if (birth.defaultImage) {
            imagesReady = true;
          } else if (birth.images) {
            try {
              const imageData = JSON.parse(birth.images);
              // Check if images object has content (not empty)
              if (Object.keys(imageData).length > 0 && 
                  ((imageData.t && imageData.t.length > 0) || 
                   (imageData.thumbnail && imageData.thumbnail.length > 0))) {
                imagesReady = true;
              }
            } catch {
              // If parsing fails but images is not empty or '{}', consider it ready
              if (birth.images && birth.images.trim() !== '{}' && birth.images.trim() !== '') {
                imagesReady = true;
              }
            }
          }
          
          if (imagesReady) {
            // Check if all images are ready
            const imageList = this.getImageList(birth.images);
            const expectedCount = this.expectedImageCounts.get(birthId) || 0;
            
            // Check if we have at least some images ready
            const hasDefaultImage = !!birth.defaultImage;
            const hasImages = imageList.length > 0;
            
            // Consider complete if:
            // 1. We have all expected images OR expectedCount is 0 (unknown)
            // 2. AND we have at least defaultImage OR images in the list
            const allImagesReady = imageList.length >= expectedCount || expectedCount === 0;
            const canDisplay = hasDefaultImage || hasImages;
            
            if (allImagesReady && canDisplay) {
              // All images are ready and we can display them
              this.processingBirths.delete(birthId);
              this.expectedImageCounts.delete(birthId);
              
              // Small delay to ensure backend has finished writing
              setTimeout(() => {
                this.load(); // Refresh to show processed images
              }, 500);
              
              // Show success notification
              this.snackBar.open(
                `✓ All ${imageList.length} image(s) have been processed and are now available!`,
                'OK',
                {
                  duration: 4000,
                  horizontalPosition: 'center',
                  verticalPosition: 'top',
                  panelClass: ['success-snackbar']
                }
              );
            } else if (hasImages) {
              // Some images are ready - refresh to show them, but continue polling
              this.load(); // Refresh to show available images
              this.pollForImageProcessing(birthId, attempts + 1, maxAttempts);
            } else {
              // Still processing, poll again
              this.pollForImageProcessing(birthId, attempts + 1, maxAttempts);
            }
          } else {
            // Still processing, poll again
            this.pollForImageProcessing(birthId, attempts + 1, maxAttempts);
          }
        },
        error: () => {
          // On error, stop polling and refresh
          this.processingBirths.delete(birthId);
          this.load();
        }
      });
    }, 2000); // Poll every 2 seconds
  }

  remove(id: number | undefined) {
    if (!id) return;
    this.birthService.delete(id).subscribe(() => this.load());
  }

  onFileSelected(event: any) {
    const files = event.target.files;
    if (files && files.length > 0) {
      const fileArray = Array.from(files) as File[];
      this.form.images = fileArray;
      
      // Clear previous previews
      this.imagePreviews = [];
      
      // Create previews for all selected images with thumbnails
      let processedCount = 0;
      fileArray.forEach((file, index) => {
        try {
          const reader = new FileReader();
          reader.onerror = (error) => {
            console.error('Error reading file:', file.name, error);
            processedCount++;
            if (processedCount === fileArray.length && this.imagePreviews.length === 0) {
              console.error('No previews were created');
            }
          };
          
          reader.onload = (e: any) => {
            try {
              const fullPreview = e.target.result;
              // Generate thumbnail for immediate display
              this.generateThumbnail(file, 150).then(thumbnail => {
                this.imagePreviews.push({
                  file: file,
                  preview: fullPreview,
                  thumbnail: thumbnail,
                  isDefault: index === 0 // First image is default by default
                });
                
                // Update default index
                if (index === 0) {
                  this.defaultImageIndex = 0;
                }
                
                processedCount++;
                console.log(`Preview created for ${file.name} (${processedCount}/${fileArray.length})`);
              }).catch(error => {
                console.error('Error generating thumbnail for:', file.name, error);
                // Fallback: use full preview if thumbnail generation fails
                this.imagePreviews.push({
                  file: file,
                  preview: fullPreview,
                  thumbnail: fullPreview,
                  isDefault: index === 0
                });
                if (index === 0) {
                  this.defaultImageIndex = 0;
                }
                processedCount++;
              });
            } catch (error) {
              console.error('Error processing file preview:', file.name, error);
              processedCount++;
            }
          };
          
          reader.readAsDataURL(file);
        } catch (error) {
          console.error('Error setting up file reader for:', file.name, error);
          processedCount++;
        }
      });
    } else {
      // No files selected, clear previews
      this.imagePreviews = [];
      this.form.images = [];
    }
  }
  
  private generateThumbnail(file: File, maxSize: number): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          // Calculate thumbnail dimensions maintaining aspect ratio
          if (width > height) {
            if (width > maxSize) {
              height = (height * maxSize) / width;
              width = maxSize;
            }
          } else {
            if (height > maxSize) {
              width = (width * maxSize) / height;
              height = maxSize;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg', 0.8));
          } else {
            resolve(e.target.result); // Fallback to original
          }
        };
        img.onerror = () => resolve(e.target.result); // Fallback to original
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  selectDefaultImage(index: number) {
    this.defaultImageIndex = index;
    // Update previews
    this.imagePreviews.forEach((preview, i) => {
      preview.isDefault = i === index;
    });
  }

  removeImagePreview(index: number) {
    this.imagePreviews.splice(index, 1);
    this.form.images = this.imagePreviews.map(p => p.file);
    
    // Adjust default index if needed
    if (index === this.defaultImageIndex) {
      this.defaultImageIndex = 0; // Reset to first image
      if (this.imagePreviews.length > 0) {
        this.imagePreviews[0].isDefault = true;
      }
    } else if (index < this.defaultImageIndex) {
      this.defaultImageIndex--; // Adjust index
    }
  }

  getImageThumbnail(birth: Birth): string | null {
    // Use defaultImage if available (highest priority)
    if (birth.defaultImage) {
      return `http://localhost:8080/uploads/${birth.defaultImage}`;
    }
    
    // Try to get from images JSON
    if (birth.images) {
      try {
        const imageData = JSON.parse(birth.images);
        // Check if images object is empty (still processing)
        if (Object.keys(imageData).length === 0) {
          // Still processing - check if we should show loading
          if (birth.id && this.processingBirths.has(birth.id)) {
            return null; // Show loading indicator
          }
          return null;
        }
        
        // Get first thumbnail from available images
        if (imageData.t && imageData.t.length > 0) {
          // New compact format - use first thumbnail
          return `http://localhost:8080/uploads/${imageData.t[0]}`;
        } else if (imageData.thumbnail && imageData.thumbnail.length > 0) {
          // Fallback for old format
          return `http://localhost:8080/uploads/${imageData.thumbnail[0]}`;
        }
      } catch {
        // If not JSON and not empty, treat as single image path
        if (birth.images && birth.images.trim() !== '{}' && birth.images.trim() !== '') {
          return `http://localhost:8080/uploads/${birth.images}`;
        }
      }
    }
    
    // If processing, show loading indicator
    if (birth.id && this.processingBirths.has(birth.id)) {
      return null; // Show loading indicator
    }
    
    return null;
  }
  
  isProcessingImages(birth: Birth): boolean {
    return birth.id !== undefined && this.processingBirths.has(birth.id);
  }
  
  getImageProgress(birth: Birth): { ready: number; total: number; percentage: number } | null {
    if (!birth.id || !this.processingBirths.has(birth.id)) {
      return null;
    }
    
    const imageList = this.getImageList(birth.images);
    const expectedCount = this.expectedImageCounts.get(birth.id) || 0;
    const readyCount = imageList.length;
    
    if (expectedCount === 0) {
      return null;
    }
    
    return {
      ready: readyCount,
      total: expectedCount,
      percentage: Math.round((readyCount / expectedCount) * 100)
    };
  }
  
  getReadyImageCount(birth: Birth): number {
    return this.getImageList(birth.images).length;
  }
  
  getExpectedImageCount(birth: Birth): number {
    if (!birth.id) return 0;
    return this.expectedImageCounts.get(birth.id) || this.getImageList(birth.images).length;
  }

  navigateToAnimalProfile(birth: Birth) {
    // Open modal with images - include loading placeholders if processing
    const imageList = this.getImageList(birth.images);
    const expectedCount = this.getExpectedImageCount(birth);
    const isProcessing = this.isProcessingImages(birth);
    
    // Create array with actual images and loading placeholders
    const imagesWithPlaceholders: string[] = [...imageList];
    if (isProcessing && expectedCount > imageList.length) {
      // Add placeholders for images still processing
      const remaining = expectedCount - imageList.length;
      for (let i = 0; i < remaining; i++) {
        imagesWithPlaceholders.push('__LOADING__'); // Special marker for loading state
      }
    }
    
    const modalData: ImageModalData = {
      images: imagesWithPlaceholders,
      title: this.translationService.translate('births.animal-images'),
      animalBarcode: birth.animalBarcode || '',
      isProcessing: isProcessing,
      readyCount: imageList.length,
      totalCount: expectedCount
    };

    this.dialog.open(ImageModalComponent, {
      data: modalData,
      width: '90vw',
      maxWidth: '1200px',
      height: '90vh',
      maxHeight: '800px',
      panelClass: 'image-modal-panel'
    });
  }

  openDefaultImageSelector(birth: Birth) {
    const imageList = this.getImageList(birth.images);
    if (imageList.length <= 1) {
      // No need to show selector if only one image
      return;
    }

    const selectorData: DefaultImageSelectorData = {
      images: imageList,
      currentDefault: birth.defaultImage || imageList[0],
      animalBarcode: birth.animalBarcode || ''
    };

    const dialogRef = this.dialog.open(DefaultImageSelectorComponent, {
      data: selectorData,
      width: '80vw',
      maxWidth: '800px',
      height: '80vh',
      maxHeight: '600px',
      panelClass: 'default-selector-panel'
    });

    dialogRef.afterClosed().subscribe(selectedImage => {
      if (selectedImage && birth.id) {
        this.updateDefaultImage(birth.id, selectedImage);
      }
    });
  }

  private updateDefaultImage(birthId: number, defaultImage: string) {
    // Update the default image in the backend
    this.birthService.updateDefaultImage(birthId, defaultImage).subscribe({
      next: () => {
        // Reload the births list to reflect the change
        this.load();
      },
      error: (error) => {
        console.error('Failed to update default image:', error);
      }
    });
  }

  getImageList(images: string | undefined): string[] {
    if (!images) return [];
    
    try {
      // Parse JSON to get all thumbnail images
      const imageData = JSON.parse(images);
      if (imageData.t && Array.isArray(imageData.t)) {
        // New compact format
        return imageData.t;
      } else if (imageData.thumbnail && Array.isArray(imageData.thumbnail)) {
        // Fallback for old format
        return imageData.thumbnail;
      }
    } catch {
      // If not JSON, treat as single image path
      return [images];
    }
    
    return [];
  }
}
