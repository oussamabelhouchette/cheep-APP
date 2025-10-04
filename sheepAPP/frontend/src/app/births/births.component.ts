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
    
    this.birthService.create(this.form).subscribe(() => {
      this.reset();
      this.load();
    });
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

  getImageThumbnail(images: string | undefined): string | null {
    if (!images) return null;
    try {
      const imageUrls = JSON.parse(images);
      return imageUrls && imageUrls.length > 0 ? imageUrls[0] : null;
    } catch {
      return null;
    }
  }

  navigateToAnimalProfile(birth: Birth) {
    // For now, redirect to empty animal profile page
    // Will be implemented later to show all original images
    console.log('Navigate to animal profile for birth:', birth);
    // TODO: Implement navigation to animal profile page
  }
}
