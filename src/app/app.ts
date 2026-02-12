import { Component } from '@angular/core';
import { CryptoDashboardComponent } from './features/dashboard/crypto-dashboard.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CryptoDashboardComponent],
  template: `
    <app-crypto-dashboard></app-crypto-dashboard>
  `,
  styles: [`
    :host { display: block; height: 100%; }
  `]
})
export class App { }
