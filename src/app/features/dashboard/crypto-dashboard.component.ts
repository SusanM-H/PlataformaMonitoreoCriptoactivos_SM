import { Component, OnInit, OnDestroy, signal, computed, effect, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { CryptoService } from '../../core/services/crypto.service';
import { Asset } from '../../core/models/asset.model';
import { CryptoCardComponent } from './components/crypto-card.component';
import { CryptoDetailComponent } from './components/crypto-detail.component';
import { Subscription, interval } from 'rxjs';

@Component({
  selector: 'app-crypto-dashboard',
  standalone: true,
  imports: [CommonModule, CryptoCardComponent, CryptoDetailComponent],
  providers: [DatePipe],
  template: `
    <div class="container">
      <header class="header">
        <h1 class="page-title">Crypto Monitor</h1>
        <div class="controls">
          <label class="label">Alert Threshold ($):</label>
          <input type="number" 
                 [value]="alertThreshold()"
                 (input)="updateThreshold($event)"
                 class="input-field"
                 placeholder="Enter price...">
        </div>
      </header>

      <!-- Venezuela Context Header -->
      <div class="summary-grid">
        <!-- Market Status -->
        <div class="summary-card status-card">
          <div class="summary-label">ESTADO DEL MERCADO</div>
          <div class="summary-value">ACTIVO</div>
          <div class="summary-sub">{{ rawPrices().length }} Activos en Monitoreo</div>
        </div>

        <!-- Top Performer -->
        <div class="summary-card performer-card">
          <div class="summary-label">TOP PERFORMER</div>
          <div class="summary-value">{{ topPerformer()?.symbol || '--' }}</div>
          <div class="summary-sub">Líder del Mercado</div>
        </div>

        <!-- Frequency -->
        <div class="summary-card frequency-card">
          <div class="summary-label">FRECUENCIA</div>
          <div class="summary-value">200 ms</div>
          <div class="summary-sub">Actualización en vivo</div>
        </div>

        <!-- Date & Time (VET) -->
        <div class="summary-card time-card">
          <div class="summary-label">FECHA Y HORA</div>
          <div class="summary-value">{{ currentTime() | date:'dd/MM/yyyy' }}</div>
          <div class="summary-value-time">{{ currentTime() | date:'HH:mm:ss' }}</div>
          <div class="summary-sub vet-text">VET (Venezuela)</div>
        </div>
      </div>
      
      <div class="grid-container">
        @for (asset of filteredAssets(); track asset.id) {
          <app-crypto-card 
            class="clickable-card"
            (click)="selectAsset(asset)"
            [asset]="asset" 
            [threshold]="alertThreshold()"
            [stats]="stats()[asset.id]">
          </app-crypto-card>
        }
      </div>
    </div>

    <!-- Detail Modal -->
    @if (selectedAsset()) {
        <app-crypto-detail 
            [asset]="selectedAsset()!" 
            [history]="getSelectedHistory()"
            (close)="clearSelection()">
        </app-crypto-detail>
    }
  `,
  styles: [`
    :host { display: block; min-height: 100vh; background-color: #0b1120; color: white; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
    .container { max-width: 1400px; margin: 0 auto; padding: 2rem; }
    
    /* Summary Grid */
    .summary-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }
    
    .summary-card {
      background-color: #111827;
      border-radius: 0.75rem;
      padding: 1.5rem;
      border-top: 4px solid transparent; /* Placeholder for colors */
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.5);
    }

    .status-card { border-top-color: #22c55e; }     /* Green */
    .performer-card { border-top-color: #f97316; }  /* Orange */
    .frequency-card { border-top-color: #3b82f6; }  /* Blue */
    .time-card { border-top-color: #a855f7; }       /* Purple */

    .summary-label { font-size: 0.75rem; font-weight: 600; color: #9ca3af; letter-spacing: 0.05em; margin-bottom: 0.5rem; text-transform: uppercase; }
    .summary-value { font-size: 1.875rem; font-weight: 700; color: white; line-height: 1.2; }
    .summary-value-time { font-size: 1.875rem; font-weight: 700; color: white; line-height: 1.2; }
    .summary-sub { font-size: 0.875rem; color: #6b7280; margin-top: 0.5rem; }
    .vet-text { color: #3b82f6; }

    /* Controls */
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; border-bottom: 1px solid #1f2937; padding-bottom: 1rem; }
    .page-title { font-size: 1.5rem; font-weight: bold; margin: 0; color: #e5e7eb; }
    .controls { display: flex; align-items: center; gap: 1rem; }
    .label { color: #d1d5db; }
    .input-field {
      padding: 0.5rem;
      border-radius: 0.25rem;
      background-color: #1f2937;
      color: white;
      border: 1px solid #374151;
      outline: none;
    }
    .input-field:focus { border-color: #3b82f6; }
    
    /* Asset Grid */
    .grid-container {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 1.5rem;
    }
    .clickable-card { cursor: pointer; transition: transform 0.2s; }
    .clickable-card:hover { transform: translateY(-4px); }
  `]
})
export class CryptoDashboardComponent implements OnInit, OnDestroy {
  private cryptoService = inject(CryptoService);
  private worker: Worker | undefined;
  private sub: Subscription | undefined;
  private clockSub: Subscription | undefined;

  // Signals for state
  readonly rawPrices = signal<Asset[]>([]);
  readonly alertThreshold = signal<number>(0);
  readonly stats = signal<Record<string, { average: number; volatility: number }>>({});
  readonly selectedAsset = signal<Asset | null>(null);

  // Time signal for VET (updates every second)
  readonly currentTime = signal<Date>(new Date());

  // Historical data for worker calculations (last 50 points now for chart)
  private priceHistory: Record<string, number[]> = {};

  // Computed signal for filtered/sorted assets
  readonly filteredAssets = computed(() => {
    return this.rawPrices().sort((a, b) => b.price - a.price);
  });

  // Computed signal for Top Performer
  readonly topPerformer = computed(() => {
    const assets = this.rawPrices();
    if (assets.length === 0) return null;
    // Find asset with highest change24h
    return assets.reduce((prev, current) =>
      (prev.change24h > current.change24h) ? prev : current
    );
  });

  constructor() {
    // Initialize Web Worker
    if (typeof Worker !== 'undefined') {
      try {
        this.worker = new Worker(new URL('../../workers/stats.worker', import.meta.url));
        this.worker.onmessage = ({ data }) => {
          this.stats.set(data);
        };
      } catch (err) {
        console.error('Web Worker failed to initialize:', err);
      }
    }
  }

  ngOnInit(): void {
    this.sub = this.cryptoService.getPrices().subscribe(assets => {
      this.rawPrices.set(assets);
      this.updateHistory(assets);
      this.postToWorker();

      // Update selected asset reference if one is open to keep price live in modal
      if (this.selectedAsset()) {
        const updated = assets.find(a => a.id === this.selectedAsset()?.id);
        if (updated) {
          this.selectedAsset.set(updated);
        }
      }
    });

    // Clock for Venezuela Time
    this.clockSub = interval(1000).subscribe(() => {
      this.currentTime.set(new Date());
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    this.clockSub?.unsubscribe();
    this.worker?.terminate();
  }

  updateThreshold(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.alertThreshold.set(Number(val));
  }

  selectAsset(asset: Asset): void {
    this.selectedAsset.set(asset);
  }

  clearSelection(): void {
    this.selectedAsset.set(null);
  }

  getSelectedHistory(): number[] {
    const asset = this.selectedAsset();
    return asset ? (this.priceHistory[asset.id] || []) : [];
  }

  private updateHistory(assets: Asset[]): void {
    assets.forEach(asset => {
      if (!this.priceHistory[asset.id]) {
        this.priceHistory[asset.id] = [];
      }
      this.priceHistory[asset.id].push(asset.price);

      // Keep only last 50 points for better charts
      if (this.priceHistory[asset.id].length > 50) {
        this.priceHistory[asset.id].shift();
      }
    });
  }

  private postToWorker(): void {
    if (this.worker) {
      this.worker.postMessage({ prices: this.priceHistory });
    }
  }
}
