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
    animalType: '',
    animalAge: 0,
    animalGender: 'Female',
    animalWeight: 0,
    animalHealthStatus: 'Healthy'
  };
  selectedId: number | null = null;
  displayedColumns: string[] = ['id', 'birthDate', 'animalBarcode', 'actions'];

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
      animalType: '',
      animalAge: 0,
      animalGender: 'Female',
      animalWeight: 0,
      animalHealthStatus: 'Healthy'
    };
    this.selectedId = null;
  }

  save() {
    this.birthService.create(this.form).subscribe(() => {
      this.reset();
      this.load();
    });
  }

  remove(id: number | undefined) {
    if (!id) return;
    this.birthService.delete(id).subscribe(() => this.load());
  }
}
