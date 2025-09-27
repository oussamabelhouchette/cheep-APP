import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Feed } from '../models/feed';

@Injectable({ providedIn: 'root' })
export class FeedService {
  private http = inject(HttpClient);
  private baseUrl = '/api/feeds';

  getAll(): Observable<Feed[]> {
    return this.http.get<Feed[]>(this.baseUrl);
  }

  get(id: number): Observable<Feed> {
    return this.http.get<Feed>(`${this.baseUrl}/${id}`);
  }

  create(feed: Feed): Observable<Feed> {
    return this.http.post<Feed>(this.baseUrl, feed);
  }

  update(id: number, feed: Feed): Observable<Feed> {
    return this.http.put<Feed>(`${this.baseUrl}/${id}`, feed);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
