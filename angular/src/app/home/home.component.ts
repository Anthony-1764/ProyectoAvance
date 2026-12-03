import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subject, catchError, combineLatest, map, of, startWith, switchMap } from 'rxjs';
import { PaginationComponent } from '../pagination/pagination.component';
import { Product, ProductlistComponent } from '../productlist/productlist.component';
import { ApiService } from '../service/api.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, PaginationComponent, ProductlistComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly refresh = new Subject<void>();
  private readonly pageSize = 8;

  private readonly highlights = ['Carapulcra con sopa seca', 'Tejas iqueñas', 'Chicha morada',
    'Degustación de vinos y cremas', 'Ingreso a piscina', 'Full day para grupos'];

  products: Product[] = [];
  currentPage = 1;
  totalPages = 0;
  loading = true;
  error = '';
  search = '';

  constructor(
    private readonly apiService: ApiService,
    private readonly router: Router,
    private readonly route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    combineLatest([this.route.queryParamMap, this.refresh.pipe(startWith(undefined))]).pipe(
      switchMap(([params]) => {
        this.search = params.get('search')?.trim() || '';
        const requestedPage = Number(params.get('page'));
        const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
        this.loading = true;
        this.error = '';
        const request = this.search ? this.apiService.searchProducts(this.search) : this.apiService.getAllProducts();
        return request.pipe(
          map(response => ({ products: (response.productList ?? []) as Product[], page, error: '' })),
          catchError(error => of({
            products: [],
            page: 1,
            error: this.search && error.status === 404 ? '' : 'No pudimos cargar los productos. Intenta de nuevo.'
          }))
        );
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(({ products, page, error }) => {
      this.loading = false;
      this.error = error;
      if (!this.search) {
        const featured = this.highlights.flatMap(name => {
          const product = products.find(item => item.name === name);
          return product ? [product] : [];
        });
        this.currentPage = 1;
        this.totalPages = 1;
        this.products = [...featured, ...products.filter(item => !featured.includes(item))].slice(0, 6);
        return;
      }
      this.totalPages = Math.ceil(products.length / this.pageSize);
      this.currentPage = Math.min(page, this.totalPages || 1);
      const start = (this.currentPage - 1) * this.pageSize;
      this.products = products.slice(start, start + this.pageSize);
    });
  }

  retry(): void {
    this.refresh.next();
  }

  changePage(page: number): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { page },
      queryParamsHandling: 'merge',
      fragment: 'productos'
    });
  }
}