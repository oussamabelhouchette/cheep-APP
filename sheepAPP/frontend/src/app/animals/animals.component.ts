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
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { Animal } from '../models/animal';
import { AnimalType } from '../models/animal-type';
import { AnimalService } from '../services/animal.service';
import { AnimalTypeService } from '../services/animal-type.service';
import { TranslationService } from '../services/translation.service';
import { TranslatePipe } from '../pipes/translate.pipe';

@Component({
  selector: 'app-animals',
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
    MatPaginatorModule,
    TranslatePipe
  ],
  templateUrl: './animals.component.html',
  styleUrl: './animals.component.css'
})
export class AnimalsComponent {
  private animalService = inject(AnimalService);
  private animalTypeService = inject(AnimalTypeService);
  public translationService = inject(TranslationService);

  animals: Animal[] = [];
  filteredAnimals: Animal[] = [];
  animalTypes: AnimalType[] = [];
  form: Animal = { name: '', type: '', age: 0, gender: 'Female', ownershipType: 'غنمي', weight: 0, healthStatus: 'Healthy' };
  selectedId: number | null = null;
  displayedColumns: string[] = ['id', 'barcode', 'name', 'type', 'age', 'gender', 'ownershipType', 'weight', 'healthStatus', 'actions'];
  
  // Search and pagination
  searchFilters = {
    barcode: '',
    type: '',
    ownershipType: ''
  };
  pageSize: number = 10;
  pageIndex: number = 0;
  totalItems: number = 0;

  ngOnInit() {
    this.load();
    this.loadAnimalTypes();
  }

  load() {
    this.animalService.getAll().subscribe(data => {
      this.animals = data;
      this.applySearchAndPagination();
    });
  }

  loadAnimalTypes() {
    this.animalTypeService.getAll().subscribe(data => (this.animalTypes = data));
  }

  search() {
    this.animalService.search(this.searchFilters).subscribe(data => {
      this.filteredAnimals = data;
      this.totalItems = data.length;
      this.pageIndex = 0;
    });
  }

  clearSearch() {
    this.searchFilters = {
      barcode: '',
      type: '',
      ownershipType: ''
    };
    this.filteredAnimals = [...this.animals];
    this.totalItems = this.animals.length;
    this.pageIndex = 0;
  }

  applySearchAndPagination() {
    this.filteredAnimals = [...this.animals];
    this.totalItems = this.animals.length;
    this.pageIndex = 0;
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
  }

  get paginatedAnimals(): Animal[] {
    const startIndex = this.pageIndex * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.filteredAnimals.slice(startIndex, endIndex);
  }

  hasActiveFilters(): boolean {
    return !!(this.searchFilters.barcode.trim() || 
              this.searchFilters.type.trim() || 
              this.searchFilters.ownershipType.trim());
  }

  edit(animal: Animal) {
    this.form = { ...animal };
    this.selectedId = animal.id ?? null;
  }

  reset() {
    this.form = { name: '', type: '', age: 0, gender: 'Female', ownershipType: 'غنمي', weight: 0, healthStatus: 'Healthy' };
    this.selectedId = null;
  }

  save() {
    if (this.selectedId) {
      this.animalService.update(this.selectedId, this.form).subscribe(() => {
        this.reset();
        this.load();
      });
    } else {
      this.animalService.create(this.form).subscribe(() => {
        this.reset();
        this.load();
      });
    }
  }

  remove(id: number | undefined) {
    if (!id) return;
    this.animalService.delete(id).subscribe(() => {
      this.load();
    });
  }
}
