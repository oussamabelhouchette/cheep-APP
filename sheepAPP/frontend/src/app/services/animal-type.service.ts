import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AnimalType } from '../models/animal-type';

@Injectable({ providedIn: 'root' })
export class AnimalTypeService {
  private http = inject(HttpClient);
  private baseUrl = '/api/animal-types';

  getAll(): Observable<AnimalType[]> {
    return this.http.get<AnimalType[]>(this.baseUrl);
  }

  get(id: number): Observable<AnimalType> {
    return this.http.get<AnimalType>(`${this.baseUrl}/${id}`);
  }

  create(animalType: AnimalType): Observable<AnimalType> {
    return this.http.post<AnimalType>(this.baseUrl, animalType);
  }

  update(id: number, animalType: AnimalType): Observable<AnimalType> {
    return this.http.put<AnimalType>(`${this.baseUrl}/${id}`, animalType);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
