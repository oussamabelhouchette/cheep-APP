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
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { Animal } from '../models/animal';
import { AnimalService } from '../services/animal.service';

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
    MatExpansionModule,
    MatTooltipModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  templateUrl: './animals.component.html',
  styleUrl: './animals.component.css'
})
export class AnimalsComponent {
  private animalService = inject(AnimalService);

  animals: Animal[] = [];
  form: Animal = { name: '', type: '', birthDate: '', gender: '', weight: 0, healthStatus: 'Healthy' };
  selectedId: number | null = null;
  displayedColumns: string[] = ['id', 'name', 'type', 'birthDate', 'gender', 'weight', 'healthStatus', 'actions'];

  ngOnInit() {
    this.load();
  }

  load() {
    this.animalService.getAll().subscribe(data => (this.animals = data));
  }

  edit(animal: Animal) {
    this.form = { ...animal };
    this.selectedId = animal.id ?? null;
  }

  reset() {
    this.form = { name: '', type: '', birthDate: '', gender: '', weight: 0, healthStatus: 'Healthy' };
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
    this.animalService.delete(id).subscribe(() => this.load());
  }
}
