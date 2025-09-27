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
import { Feed } from '../models/feed';
import { FeedService } from '../services/feed.service';

@Component({
  selector: 'app-feeds',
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
    MatTooltipModule
  ],
  templateUrl: './feeds.component.html',
  styleUrl: './feeds.component.css'
})
export class FeedsComponent {
  private feedService = inject(FeedService);

  feeds: Feed[] = [];
  form: Feed = { name: '', type: '', stockQuantity: 0, unitPrice: 0, supplier: '' };
  selectedId: number | null = null;
  displayedColumns: string[] = ['id', 'name', 'type', 'stockQuantity', 'unitPrice', 'supplier', 'actions'];

  ngOnInit() {
    this.load();
  }

  load() {
    this.feedService.getAll().subscribe(data => (this.feeds = data));
  }

  edit(feed: Feed) {
    this.form = { ...feed };
    this.selectedId = feed.id ?? null;
  }

  reset() {
    this.form = { name: '', type: '', stockQuantity: 0, unitPrice: 0, supplier: '' };
    this.selectedId = null;
  }

  save() {
    if (this.selectedId) {
      this.feedService.update(this.selectedId, this.form).subscribe(() => {
        this.reset();
        this.load();
      });
    } else {
      this.feedService.create(this.form).subscribe(() => {
        this.reset();
        this.load();
      });
    }
  }

  remove(id: number | undefined) {
    if (!id) return;
    this.feedService.delete(id).subscribe(() => this.load());
  }
}
