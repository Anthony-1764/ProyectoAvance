import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LoginDialogService {
  private readonly request = new Subject<void>();
  readonly openRequested = this.request.asObservable();

  open(): void {
    this.request.next();
  }
}