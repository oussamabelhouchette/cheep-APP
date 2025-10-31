import { Component, inject } from '@angular/core';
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

  ngOnInit() {
    this.load();
    this.loadAnimalTypes();
  }

  load() {
    this.birthService.getAll().subscribe(data => (this.births = data));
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
      this.birthService.createWithImages(this.form, this.form.images).subscribe(() => {
        this.reset();
        this.load();
      });
    } else {
      this.birthService.create(this.form).subscribe(() => {
        this.reset();
        this.load();
      });
    }
  }

  remove(id: number | undefined) {
    if (!id) return;
    this.birthService.delete(id).subscribe(() => this.load());
  }

  onFileSelected(event: any) {
    const files = event.target.files;
    if (files) {
      this.form.images = Array.from(files);
    }
  }

  getImageThumbnail(birth: Birth): string | null {
    // Use defaultImage if available, otherwise parse from images JSON
    if (birth.defaultImage) {
      return `http://localhost:8080/uploads/${birth.defaultImage}`;
    }
    
    if (birth.images) {
      try {
        const imageData = JSON.parse(birth.images);
        if (imageData.t && imageData.t.length > 0) {
          // New compact format
          return `http://localhost:8080/uploads/${imageData.t[0]}`;
        } else if (imageData.thumbnail && imageData.thumbnail.length > 0) {
          // Fallback for old format
          return `http://localhost:8080/uploads/${imageData.thumbnail[0]}`;
        }
      } catch {
        // If not JSON, treat as single image path
        return `http://localhost:8080/uploads/${birth.images}`;
      }
    }
    
    return null;
  }

  navigateToAnimalProfile(birth: Birth) {
    // Open modal with images
    const modalData: ImageModalData = {
      images: this.getImageList(birth.images),
      title: this.translationService.translate('births.animal-images'),
      animalBarcode: birth.animalBarcode || ''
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

  selectDefaultImage(birth: Birth) {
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
