import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { LoginComponent } from '../login/login.component';
import { ApiService } from '../service/api.service';
import { LoginDialogService } from '../service/login-dialog.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, LoginComponent],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent implements OnInit, OnDestroy {
  @ViewChild('loginDialog', { static: true }) private loginDialog!: ElementRef<HTMLDialogElement>;

  isAdmin = false;
  isAuthenticated = false;
  loginFormVisible = false;
  searchValue = '';
  private readonly subscriptions = new Subscription();

  constructor(
    private readonly apiService: ApiService,
    private readonly router: Router,
    readonly login: LoginDialogService
  ) {}

  ngOnInit(): void {
    this.updateAuth();
    this.subscriptions.add(this.apiService.authStatuschanged.subscribe(() => this.updateAuth()));
    this.subscriptions.add(this.login.openRequested.subscribe(() => {
      const dialog = this.loginDialog.nativeElement;
      if (this.isAuthenticated || dialog.open) return;

      this.loginFormVisible = true;
      dialog.showModal();
    }));
    this.subscriptions.add(this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe(event => {
      const url = this.router.parseUrl(event.urlAfterRedirects);
      if (url.queryParamMap.get('acceso') !== '1') return;

      this.login.open();
      this.router.navigate([], { queryParams: { acceso: null }, queryParamsHandling: 'merge', replaceUrl: true });
    }));
  }

  closeLogin(): void {
    this.loginDialog.nativeElement.close();
  }

  handleSearchSubmit(): void {
    this.router.navigate(['/carta'], { queryParams: { search: this.searchValue.trim() || null } });
  }

  handleLogout(): void {
    if (window.confirm('¿Quieres cerrar sesión?')) {
      this.apiService.logout();
      this.apiService.authStatuschanged.emit();
      this.router.navigate(['/home']);
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  private updateAuth(): void {
    this.isAuthenticated = this.apiService.isAuthenticated();
    this.isAdmin = this.apiService.isAdmin();
  }
}