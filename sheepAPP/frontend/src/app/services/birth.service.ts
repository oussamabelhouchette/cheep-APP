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

  createWithImages(birthRequest: BirthCreateRequest, files: File[], defaultImageIndex: number = 0): Observable<Birth> {
    const formData = new FormData();
    
    // Format the date properly for LocalDate parsing
    const formattedRequest = {
      ...birthRequest,
      birthDate: birthRequest.birthDate // Keep as string, backend will parse it
    };
    
    const birthDataJson = JSON.stringify(formattedRequest);
    console.log('Sending birth data:', birthDataJson);
    console.log('Sending files:', files);
    console.log('Default image index:', defaultImageIndex);
    
    formData.append('birthData', birthDataJson);
    formData.append('defaultImageIndex', defaultImageIndex.toString());
    
    // Add files
    files.forEach(file => {
      formData.append('files', file);
    });
    
    return this.http.post<Birth>(`${this.baseUrl}/with-images`, formData);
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

  updateDefaultImage(id: number, defaultImagePath: string): Observable<Birth> {
    return this.http.put<Birth>(`${this.baseUrl}/${id}/default-image`, defaultImagePath);
  }

  testMultipart(): Observable<string> {
    const formData = new FormData();
    formData.append('test', 'Hello World');
    return this.http.post<string>(`${this.baseUrl}/test-multipart`, formData);
  }
}
