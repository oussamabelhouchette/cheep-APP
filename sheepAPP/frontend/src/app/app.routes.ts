import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./animals/animals.component').then(m => m.AnimalsComponent) },
  { path: 'animal-types', loadComponent: () => import('./animal-types/animal-types.component').then(m => m.AnimalTypesComponent) },
  { path: 'births', loadComponent: () => import('./births/births.component').then(m => m.BirthsComponent) },
  { path: '**', redirectTo: '' }
];
