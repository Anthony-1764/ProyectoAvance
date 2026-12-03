import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../service/api.service';
import { CartService } from '../service/cart.service';
import { LoginDialogService } from '../service/login-dialog.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css'
})
export class CartComponent implements OnInit {
  cart: any[] = [];
  totalPrice = 0;
  step: 'cart' | 'review' | 'complete' = 'cart';
  message = '';
  submitting = false;

  constructor(
    private readonly apiService: ApiService,
    private readonly cartService: CartService,
    readonly login: LoginDialogService
  ) {}

  get isAuthenticated(): boolean {
    return this.apiService.isAuthenticated();
  }

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart(): void {
    this.cart = this.cartService.getCart();
    this.totalPrice = this.cart.reduce((total, item) => total + item.price * item.quantity, 0);
  }

  incrementItem(itemId: number): void {
    this.cartService.incrementItem(itemId);
    this.loadCart();
  }

  decrementItem(itemId: number): void {
    this.cartService.decrementItem(itemId);
    this.loadCart();
  }

  removeItem(itemId: number): void {
    this.cartService.removeItem(itemId);
    this.loadCart();
  }

  clearCart(): void {
    this.cartService.clearCart();
    this.loadCart();
  }

  showReview(heading: HTMLElement): void {
    if (!this.cart.length) return;
    this.message = '';
    this.step = 'review';
    heading.focus();
  }

  returnToCart(heading: HTMLElement): void {
    this.message = '';
    this.step = 'cart';
    heading.focus();
  }

  handleCheckOut(heading: HTMLElement): void {
    if (this.submitting || !this.cart.length) return;
    if (!this.isAuthenticated) {
      this.login.open();
      return;
    }

    this.message = '';
    this.submitting = true;
    const items = this.cart.map(item => ({ productId: item.id, quantity: item.quantity }));
    this.apiService.createOrder({ totalPrice: this.totalPrice, items }).subscribe({
      next: (response) => {
        this.submitting = false;
        if (response.status !== 200) {
          this.message = response.message || 'No se pudo registrar el pedido.';
          return;
        }
        this.clearCart();
        this.step = 'complete';
        heading.focus();
      },
      error: (error) => {
        this.submitting = false;
        this.message = error.error?.message || 'No se pudo registrar el pedido. Intenta de nuevo.';
      }
    });
  }
}