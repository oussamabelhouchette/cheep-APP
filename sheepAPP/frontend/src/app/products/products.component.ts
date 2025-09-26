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
import { Product } from '../models/product';
import { ProductService } from '../services/product.service';

@Component({
  selector: 'app-products',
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
  templateUrl: './products.component.html',
  styleUrl: './products.component.css'
})
export class ProductsComponent {
  private productService = inject(ProductService);

  products: Product[] = [];
  form: Product = { name: '', description: '', price: 0 };
  selectedId: number | null = null;
  displayedColumns: string[] = ['id', 'name', 'description', 'price', 'actions'];

  ngOnInit() {
    this.load();
  }

  load() {
    this.productService.getAll().subscribe(data => (this.products = data));
  }

  edit(p: Product) {
    this.form = { ...p };
    this.selectedId = p.id ?? null;
  }

  reset() {
    this.form = { name: '', description: '', price: 0 };
    this.selectedId = null;
  }

  save() {
    if (this.selectedId) {
      this.productService.update(this.selectedId, this.form).subscribe(() => {
        this.reset();
        this.load();
      });
    } else {
      this.productService.create(this.form).subscribe(() => {
        this.reset();
        this.load();
      });
    }
  }

  remove(id: number | undefined) {
    if (!id) return;
    this.productService.delete(id).subscribe(() => this.load());
  }
}





