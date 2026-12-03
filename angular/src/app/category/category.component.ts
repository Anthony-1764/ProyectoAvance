import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, catchError, combineLatest, map, of, startWith, switchMap } from 'rxjs';
import { Product, ProductlistComponent } from '../productlist/productlist.component';
import { ApiService } from '../service/api.service';

interface Category { id: number; name: string }

@Component({
  selector: 'app-category',
  standalone: true,
  imports: [CommonModule, ProductlistComponent],
  templateUrl: './category.component.html',
  styleUrl: './category.component.css'
})
export class CategoryComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly refresh = new Subject<void>();
  categories: Category[] = [];
  products: Product[] = [];
  category = '';
  search = '';
  loading = true;
  error = '';
  categoriesError = false;

  constructor(private api: ApiService, private route: ActivatedRoute, private router: Router) {}

  get selection(): string {
    return this.categories.find(item => String(item.id) === this.category)?.name ?? 'Toda la carta';
  }

  ngOnInit(): void {
    this.fetchCategories();
    combineLatest([this.route.paramMap, this.route.queryParamMap, this.refresh.pipe(startWith(undefined))]).pipe(
      map(([path, query]) => ({
        category: query.get('categoria') ?? path.get('categoryId') ?? '',
        search: query.get('search')?.trim() ?? ''
      })),
      switchMap(({ category, search }) => {
        this.category = /^\d+$/.test(category) ? category : '';
        this.search = search;
        this.loading = true;
        this.error = '';
        const request = this.category ? this.api.getAllProductsByCategotyId(this.category) : this.api.getAllProducts();
        return request.pipe(
          map(response => {
            const term = this.normalize(search);
            const items: Product[] = response.productList ?? [];
            return {
              products: term ? items.filter(item => this.normalize(item.name + ' ' + (item.description ?? '')).includes(term)) : items,
              error: ''
            };
          }),
          catchError(error => of({
            products: [],
            error: error.status === 404 ? '' : 'No pudimos cargar la carta. Intenta otra vez.'
          }))
        );
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(({ products, error }) => {
      this.products = products;
      this.error = error;
      this.loading = false;
    });
  }

  choose(category: string, search = this.search): void {
    this.router.navigate(['/carta'], { queryParams: { categoria: category || null, search: search || null } });
  }

  retry(): void {
    if (this.categoriesError) this.fetchCategories();
    this.refresh.next();
  }

  private fetchCategories(): void {
    this.categoriesError = false;
    this.api.getAllCategory().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: response => { this.categories = response.categoryList ?? []; },
      error: () => { this.categoriesError = true; }
    });
  }

  private normalize(text: string): string {
    return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  }
}
