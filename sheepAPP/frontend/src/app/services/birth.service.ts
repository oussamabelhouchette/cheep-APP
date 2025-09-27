import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Birth, BirthCreateRequest } from '../models/birth';

@Injectable({ providedIn: 'root' })
export class BirthService {
  private http = inject(HttpClient);
  private baseUrl = '/api/births';

  getAll(): Observable<Birth[]> {
    return this.http.get<Birth[]>(this.baseUrl);
  }

  get(id: number): Observable<Birth> {
    return this.http.get<Birth>(`${this.baseUrl}/${id}`);
  }

  create(birthRequest: BirthCreateRequest): Observable<Birth> {
    return this.http.post<Birth>(this.baseUrl, birthRequest);
  }

  update(id: number, birth: Birth): Observable<Birth> {
    return this.http.put<Birth>(`${this.baseUrl}/${id}`, birth);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  getByAnimalBarcode(barcode: string): Observable<Birth[]> {
    return this.http.get<Birth[]>(`${this.baseUrl}/animal/${barcode}`);
  }
}
