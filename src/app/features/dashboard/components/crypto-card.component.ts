import { Component, Input, ChangeDetectionStrategy, OnChanges, SimpleChanges, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Asset } from '../../../core/models/asset.model';
import { HighlightChangeDirective } from '../../../shared/directives/highlight-change.directive';

@Component({
    selector: 'app-crypto-card',
    standalone: true,
    imports: [CommonModule, HighlightChangeDirective],
    template: `
    <div class="card" [class.alert-active]="isAlertActive()">
      <div class="header">
        <h3 class="title">{{ asset.name }} <span class="symbol">({{ asset.symbol }})</span></h3>
        <span class="update-count">Updates: {{ updateCount() }}</span>
      </div>
      
      <div class="price" 
           appHighlightChange 
           [price]="asset.price">
        \${{ asset.price | number:'1.2-2' }}
      </div>

      <div class="footer">
        <span [class.text-green]="asset.change24h >= 0" 
              [class.text-red]="asset.change24h < 0">
          {{ asset.change24h > 0 ? '+' : '' }}{{ asset.change24h }}%
        </span>
        <div class="stats">
           <div *ngIf="stats">
             MA: {{ stats.average | number:'1.2-2' }} | Vol: {{ stats.volatility | number:'1.4-4' }}
           </div>
        </div>
      </div>
    </div>
  `,
    styles: [`
    :host { display: block; }
    .card {
      padding: 1rem;
      border-radius: 0.5rem;
      background-color: #1f2937;
      color: white;
      transition: all 0.3s ease;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
      border: 2px solid transparent;
    }
    .alert-active {
      border-color: #ef4444;
      box-shadow: 0 0 8px rgba(239, 68, 68, 0.5);
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.5rem;
    }
    .title { font-size: 1.25rem; font-weight: bold; margin: 0; }
    .symbol { font-size: 0.875rem; color: #9ca3af; }
    .update-count { font-size: 0.75rem; color: #9ca3af; }
    .price { font-size: 1.875rem; font-family: monospace; margin-bottom: 0.5rem; font-weight: 600; }
    .footer { display: flex; justify-content: space-between; align-items: center; }
    .text-green { color: #4ade80; }
    .text-red { color: #f87171; }
    .stats { font-size: 0.75rem; color: #d1d5db; }
  `],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CryptoCardComponent implements OnChanges {
    @Input({ required: true }) asset!: Asset;
    @Input() threshold: number | null = null;
    @Input() stats: { average: number; volatility: number } | null = null;

    updateCount = signal(0);

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['asset']) {
            this.updateCount.update(c => c + 1);
        }
    }

    isAlertActive(): boolean {
        return this.threshold !== null && this.asset.price > this.threshold;
    }
}
