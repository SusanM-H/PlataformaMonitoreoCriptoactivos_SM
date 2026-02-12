import { Injectable } from '@angular/core';
import { Observable, interval, map, shareReplay } from 'rxjs';
import { Asset } from '../models/asset.model';

@Injectable({
    providedIn: 'root'
})
export class CryptoService {
    private readonly INITIAL_ASSETS: Asset[] = [
        { id: '1', name: 'Bitcoin', symbol: 'BTC', price: 65000, change24h: 2.5, lastUpdate: Date.now() },
        { id: '2', name: 'Ethereum', symbol: 'ETH', price: 3500, change24h: 1.2, lastUpdate: Date.now() },
        { id: '3', name: 'Solana', symbol: 'SOL', price: 145, change24h: -0.5, lastUpdate: Date.now() },
        { id: '4', name: 'Cardano', symbol: 'ADA', price: 0.45, change24h: 0.8, lastUpdate: Date.now() },
        { id: '5', name: 'Ripple', symbol: 'XRP', price: 0.60, change24h: -1.1, lastUpdate: Date.now() }
    ];

    // Simulating a WebSocket stream with high frequency updates (200ms)
    getPrices(): Observable<Asset[]> {
        return interval(200).pipe(
            map(() => this.simulatePriceChanges()),
            shareReplay(1)
        );
    }

    private simulatePriceChanges(): Asset[] {
        return this.INITIAL_ASSETS.map(asset => {
            const volatility = 0.002; // 0.2% max change per tick
            const change = 1 + (Math.random() * volatility * 2 - volatility);
            const newPrice = asset.price * change;

            // Update change24h slightly to make it dynamic
            const newChange24h = asset.change24h + (Math.random() * 0.1 - 0.05);

            return {
                ...asset,
                price: newPrice,
                change24h: parseFloat(newChange24h.toFixed(2)),
                lastUpdate: Date.now()
            };
        });
    }
}
