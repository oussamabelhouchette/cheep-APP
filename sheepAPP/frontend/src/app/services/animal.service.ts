import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Animal } from '../models/animal';

@Injectable({ providedIn: 'root' })
export class AnimalService {
  private http = inject(HttpClient);
  private baseUrl = '/api/animals';

  getAll(): Observable<Animal[]> {
    return this.http.get<Animal[]>(this.baseUrl);
  }

  get(id: number): Observable<Animal> {
    return this.http.get<Animal>(`${this.baseUrl}/${id}`);
  }

  create(animal: Animal): Observable<Animal> {
    return this.http.post<Animal>(this.baseUrl, animal);
  }

  update(id: number, animal: Animal): Observable<Animal> {
    return this.http.put<Animal>(`${this.baseUrl}/${id}`, animal);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  search(filters: {barcode?: string, type?: string, ownershipType?: string}): Observable<Animal[]> {
    let params = new URLSearchParams();
    
    if (filters.barcode && filters.barcode.trim()) {
      params.append('barcode', filters.barcode.trim());
    }
    if (filters.type && filters.type.trim()) {
      params.append('type', filters.type.trim());
    }
    if (filters.ownershipType && filters.ownershipType.trim()) {
      params.append('ownershipType', filters.ownershipType.trim());
    }
    
    const queryString = params.toString();
    return this.http.get<Animal[]>(`${this.baseUrl}/search${queryString ? '?' + queryString : ''}`);
  }
}
