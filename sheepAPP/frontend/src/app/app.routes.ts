import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./animals/animals.component').then(m => m.AnimalsComponent) },
  { path: 'animal-types', loadComponent: () => import('./animal-types/animal-types.component').then(m => m.AnimalTypesComponent) },
  { path: 'feeds', loadComponent: () => import('./feeds/feeds.component').then(m => m.FeedsComponent) },
  { path: '**', redirectTo: '' }
];
