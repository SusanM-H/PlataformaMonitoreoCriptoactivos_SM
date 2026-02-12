import { Component, Input, Output, EventEmitter, signal, computed } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Asset } from '../../../core/models/asset.model';
import { CryptoChartComponent } from './crypto-chart.component';

@Component({
    selector: 'app-crypto-detail',
    standalone: true,
    imports: [CommonModule, CryptoChartComponent, DatePipe],
    template: `
    <div class="modal-overlay" (click)="close.emit()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        
        <div class="modal-header">
            <div class="header-left">
                <span class="coin-icon">{{ asset.name.charAt(0) }}</span>
                <div>
                    <h2 class="asset-name">{{ asset.name }} <span class="asset-symbol">{{ asset.symbol }}</span></h2>
                    <div class="rank-badge">#{{ asset.id }}</div>
                </div>
            </div>
            <button class="close-btn" (click)="close.emit()">×</button>
        </div>

        <div class="data-row">
            <div class="price-block">
                <h1 class="main-price">\${{ asset.price | number:'1.2-2' }}</h1>
                <span class="change-tag" [class.up]="asset.change24h >= 0" [class.down]="asset.change24h < 0">
                    {{ asset.change24h > 0 ? '▲' : '▼' }} {{ asset.change24h }}% (24h)
                </span>
            </div>
            <div class="range-block">
                <div class="range-labels">
                    <span>Low: \${{ (asset.price * 0.9) | number:'1.2-2' }}</span>
                    <span>High: \${{ (asset.price * 1.1) | number:'1.2-2' }}</span>
                </div>
                <div class="range-bar">
                    <div class="range-fill" [style.width.%]="50"></div>
                </div>
            </div>
        </div>

        <div class="chart-container-box">
             <div class="chart-opts">
                <span class="opt" [class.active]="activeTab() === 'overview'" (click)="setActiveTab('overview')">Visión general</span>
                <span class="opt" [class.active]="activeTab() === 'markets'" (click)="setActiveTab('markets')">Mercados</span>
                <span class="opt" [class.active]="activeTab() === 'history'" (click)="setActiveTab('history')">Históricos</span>
             </div>
             
             <!-- Tab Content -->
             <div class="tab-content">
                
                <!-- Overview Tab -->
                @if (activeTab() === 'overview') {
                    <div class="chart-area">
                        <app-crypto-chart 
                            [data]="history" 
                            [color]="asset.change24h >= 0 ? '#22c55e' : '#ef4444'"
                            [height]="300">
                        </app-crypto-chart>
                    </div>
                }

                <!-- Markets Tab -->
                @if (activeTab() === 'markets') {
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Exchange</th>
                                    <th>Par</th>
                                    <th>Precio</th>
                                    <th>Volumen (24h)</th>
                                </tr>
                            </thead>
                            <tbody>
                                @for (m of marketData(); track m.exchange) {
                                    <tr>
                                        <td class="exchange-col">
                                            <div class="exchange-dot"></div> {{ m.exchange }}
                                        </td>
                                        <td>{{ asset.symbol }}/USDT</td>
                                        <td>\${{ m.price | number:'1.2-2' }}</td>
                                        <td>\${{ m.volume | number:'1.0-0' }}</td>
                                    </tr>
                                }
                            </tbody>
                        </table>
                    </div>
                }

                <!-- History Tab -->
                @if (activeTab() === 'history') {
                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Fecha</th>
                                    <th>Hora</th>
                                    <th>Precio</th>
                                    <th>Tendencia</th>
                                </tr>
                            </thead>
                            <tbody>
                                @for (h of historyData(); track h.timestamp) {
                                    <tr>
                                        <td>{{ h.timestamp | date:'dd/MM/yyyy' }}</td>
                                        <td>{{ h.timestamp | date:'HH:mm:ss' }}</td>
                                        <td>\${{ h.price | number:'1.2-2' }}</td>
                                        <td [class.up]="h.price >= asset.price" [class.down]="h.price < asset.price">
                                            {{ h.price >= asset.price ? 'High' : 'Low' }}
                                        </td>
                                    </tr>
                                }
                            </tbody>
                        </table>
                    </div>
                }

             </div>
        </div>

        <div class="stats-row">
            <div class="stat-box">
                <div class="stat-label">Cap. de mercado</div>
                <div class="stat-num">\${{ (asset.price * 19000000) | number:'1.0-0' }}</div>
            </div>
             <div class="stat-box">
                <div class="stat-label">Vol. comercio 24 h</div>
                <div class="stat-num">\${{ (asset.price * 50000) | number:'1.0-0' }}</div>
            </div>
             <div class="stat-box">
                <div class="stat-label">Cantidad circulante</div>
                <div class="stat-num">19.9M {{ asset.symbol }}</div>
            </div>
        </div>

      </div>
    </div>
  `,
    styles: [`
    .modal-overlay {
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background-color: rgba(0,0,0,0.8);
        display: flex; justify-content: center; align-items: center;
        z-index: 2000;
        backdrop-filter: blur(5px);
    }
    .modal-content {
        background-color: #111827;
        width: 90%; max-width: 900px;
        border-radius: 12px;
        padding: 24px;
        border: 1px solid #374151;
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
    }
    .modal-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; }
    .header-left { display: flex; gap: 16px; align-items: center; }
    .coin-icon { width: 48px; height: 48px; background: #374151; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 24px; font-weight: bold; color: #fbbf24; }
    .asset-name { font-size: 24px; font-weight: bold; margin: 0; color: white; display: flex; gap: 8px; align-items: center; }
    .asset-symbol { color: #9ca3af; font-size: 16px; font-weight: normal; }
    .rank-badge { background: #374151; color: #d1d5db; font-size: 12px; padding: 2px 6px; border-radius: 4px; width: fit-content; margin-top: 4px; }
    .close-btn { background: none; border: none; font-size: 32px; color: #9ca3af; cursor: pointer; padding: 0; line-height: 24px; }
    .close-btn:hover { color: white; }
    
    .data-row { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 32px; flex-wrap: wrap; gap: 20px; }
    .main-price { font-size: 48px; font-weight: bold; margin: 0; line-height: 1; }
    .change-tag { font-size: 18px; font-weight: 600; margin-left: 12px; }
    .up { color: #22c55e; }
    .down { color: #ef4444; }
    
    .range-block { flex: 1; max-width: 400px; }
    .range-labels { display: flex; justify-content: space-between; font-size: 12px; color: #9ca3af; margin-bottom: 4px; }
    .range-bar { height: 6px; background: #374151; border-radius: 3px; overflow: hidden; }
    .range-fill { height: 100%; background: linear-gradient(90deg, #ef4444, #22c55e); }

    .chart-container-box { background: #0b1120; border-radius: 8px; border: 1px solid #1f2937; padding: 16px; margin-bottom: 24px; }
    .chart-opts { display: flex; gap: 24px; border-bottom: 1px solid #1f2937; padding-bottom: 12px; margin-bottom: 16px; }
    .opt { font-weight: 600; color: #9ca3af; cursor: pointer; font-size: 14px; position: relative; }
    .opt:hover { color: #d1d5db; }
    .opt.active { color: #22c55e; }
    .opt.active::after { content: ''; position: absolute; bottom: -13px; left: 0; width: 100%; height: 2px; background: #22c55e; }
    
    .chart-area { height: 320px; width: 100%; }
    
    /* Tables */
    .table-container { height: 320px; overflow-y: auto; }
    .data-table { width: 100%; border-collapse: collapse; color: #d1d5db; }
    .data-table th { text-align: left; padding: 12px; border-bottom: 1px solid #374151; color: #9ca3af; font-weight: 600; font-size: 12px; position: sticky; top: 0; background: #0b1120; }
    .data-table td { padding: 12px; border-bottom: 1px solid #1f2937; font-size: 14px; }
    .data-table tr:hover { background-color: #111827; }
    .exchange-col { display: flex; align-items: center; gap: 8px; color: white; font-weight: 500; }
    .exchange-dot { width: 8px; height: 8px; border-radius: 50%; background-color: #fbbf24; }

    .stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; border-top: 1px solid #374151; padding-top: 24px; }
    .stat-label { color: #9ca3af; font-size: 14px; margin-bottom: 4px; }
    .stat-num { font-size: 18px; font-weight: 600; color: white; }
  `]
})
export class CryptoDetailComponent {
    @Input({ required: true }) asset!: Asset;
    @Input({ required: true }) history: number[] = [];
    @Output() close = new EventEmitter<void>();

    readonly activeTab = signal<'overview' | 'markets' | 'history'>('overview');

    setActiveTab(tab: 'overview' | 'markets' | 'history'): void {
        this.activeTab.set(tab);
    }

    readonly marketData = computed(() => {
        const basePrice = this.asset.price;
        return [
            { exchange: 'Binance', price: basePrice * 1.001, volume: basePrice * 12000 },
            { exchange: 'Coinbase', price: basePrice * 0.999, volume: basePrice * 8000 },
            { exchange: 'Kraken', price: basePrice * 1.002, volume: basePrice * 5000 },
            { exchange: 'KuCoin', price: basePrice * 0.998, volume: basePrice * 4500 },
            { exchange: 'Bybit', price: basePrice, volume: basePrice * 6000 },
        ];
    });

    readonly historyData = computed(() => {
        // Generate timestamps working backwards from now, 200ms per simulated tick (matched interval)
        // Or just use Date.now() - index * 1 minute for a more realistic "history" look in table
        const now = Date.now();
        return this.history.map((price, index) => ({
            timestamp: now - ((this.history.length - 1 - index) * 1000 * 60), // 1 min intervals for display
            price
        })).reverse(); // Show newest first
    });
}
