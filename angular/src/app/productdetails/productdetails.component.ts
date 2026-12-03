import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap } from 'rxjs';
import { Product } from '../productlist/productlist.component';
import { ApiService } from '../service/api.service';
import { CartService } from '../service/cart.service';

@Component({
  selector: 'app-productdetails',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './productdetails.component.html',
  styleUrl: './productdetails.component.css'
})
export class ProductdetailsComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  product: Product | null = null;
  cartItem: any = null;
  error = '';

  constructor(private apiService: ApiService, private cartService: CartService, private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.route.paramMap.pipe(
      switchMap(params => {
        this.product = null;
        this.cartItem = null;
        this.error = '';
        const id = params.get('productId');
        return id ? this.apiService.getProductById(id).pipe(
          map(response => (response.product ?? null) as Product | null),
          catchError(() => of(null))
        ) : of(null);
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(product => {
      this.product = product;
      if (product) this.cartItem = this.cartService.getCartItem(Number(product.id));
      else this.error = 'No pudimos cargar esta opción.';
    });
  }

  addToCart(): void {
    if (this.product?.price == null) return;
    this.cartService.addItem(this.product);
    this.cartItem = this.cartService.getCartItem(Number(this.product.id));
  }

  incrementItem(): void {
    if (this.product?.price == null) return;
    this.cartService.incrementItem(Number(this.product.id));
    this.cartItem = this.cartService.getCartItem(Number(this.product.id));
  }

  decrementItem(): void {
    if (this.product?.price == null || !this.cartItem) return;
    const id = Number(this.product.id);
    if (this.cartItem.quantity > 1) this.cartService.decrementItem(id);
    else this.cartService.removeItem(id);
    this.cartItem = this.cartService.getCartItem(id);
  }
}
