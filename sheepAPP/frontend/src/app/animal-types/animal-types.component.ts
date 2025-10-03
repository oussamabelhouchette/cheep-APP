import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AnimalType } from '../models/animal-type';
import { AnimalTypeService } from '../services/animal-type.service';
import { TranslationService } from '../services/translation.service';
import { TranslatePipe } from '../pipes/translate.pipe';

@Component({
  selector: 'app-animal-types',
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
    MatExpansionModule,
    MatTooltipModule,
    TranslatePipe
  ],
  templateUrl: './animal-types.component.html',
  styleUrl: './animal-types.component.css'
})
export class AnimalTypesComponent {
  private animalTypeService = inject(AnimalTypeService);
  public translationService = inject(TranslationService);

  animalTypes: AnimalType[] = [];
  form: AnimalType = { name: '' };
  selectedId: number | null = null;
  displayedColumns: string[] = ['id', 'name', 'actions'];

  ngOnInit() {
    this.load();
  }

  load() {
    this.animalTypeService.getAll().subscribe(data => (this.animalTypes = data));
  }

  edit(animalType: AnimalType) {
    this.form = { ...animalType };
    this.selectedId = animalType.id ?? null;
  }

  reset() {
    this.form = { name: '' };
    this.selectedId = null;
  }

  save() {
    if (this.selectedId) {
      this.animalTypeService.update(this.selectedId, this.form).subscribe(() => {
        this.reset();
        this.load();
      });
    } else {
      this.animalTypeService.create(this.form).subscribe(() => {
        this.reset();
        this.load();
      });
    }
  }

  remove(id: number | undefined) {
    if (!id) return;
    this.animalTypeService.delete(id).subscribe(() => this.load());
  }
}
