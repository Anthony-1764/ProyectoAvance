import { CommonModule } from '@angular/common';
import { Component, DestroyRef, EventEmitter, Output, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../service/api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {

  @Output() readonly closeRequested = new EventEmitter<void>();

  private readonly destroyRef = inject(DestroyRef);
  formData = { email: '', password: '' };
  message = '';
  submitting = false;

  constructor(private readonly apiService: ApiService) {}

  handleSubmit(): void {
    if (this.submitting) return;
    const email = this.formData.email.trim();
    const password = this.formData.password;
    if (!email || !password) {
      this.message = 'Ingresa tu correo electrónico y contraseña.';
      return;
    }

    this.message = '';
    this.submitting = true;
    this.apiService.loginUser({ email, password }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (response: any) => {
        this.submitting = false;
        if (response.status !== 200) {
          this.message = response.message || 'No se pudo iniciar sesión.';
          return;
        }

        localStorage.setItem('token', response.token);
        localStorage.setItem('role', response.role);
        this.apiService.authStatuschanged.emit();
        this.closeRequested.emit();
      },
      error: (error) => {
        this.submitting = false;
        this.message = error.error?.message || 'No se pudo iniciar sesión. Intenta de nuevo.';
      }
    });
  }
}