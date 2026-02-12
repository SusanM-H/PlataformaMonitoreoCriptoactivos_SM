export interface Asset {
    id: string;
    name: string;
    symbol: string;
    price: number;
    change24h: number; // Percentage change
    lastUpdate: number; // Timestamp
}
