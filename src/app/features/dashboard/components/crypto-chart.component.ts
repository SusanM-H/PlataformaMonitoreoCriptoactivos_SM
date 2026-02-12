import { Component, Input, OnChanges, SimpleChanges, ElementRef, ViewChild, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-crypto-chart',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="chart-container" #container>
      <svg [attr.viewBox]="'0 0 ' + width + ' ' + height" class="chart-svg">
        <!-- Gradient Definition -->
        <defs>
          <linearGradient id="chartGradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" [attr.stop-color]="color" stop-opacity="0.4"/>
            <stop offset="100%" [attr.stop-color]="color" stop-opacity="0.0"/>
          </linearGradient>
        </defs>

        <!-- Area Path (Filled) -->
        <path [attr.d]="areaPath()" 
              [attr.fill]="'url(#chartGradient)'" 
              stroke="none" />

        <!-- Line Path (Stroke) -->
        <path [attr.d]="linePath()" 
              fill="none" 
              [attr.stroke]="color" 
              stroke-width="2" 
              stroke-linecap="round" 
              stroke-linejoin="round"
              class="line-path" />
          
        <!-- Cursor/Hover Effect (Simplified for now as just a dot at the end) -->
        <circle [attr.cx]="lastPoint()?.x" 
                [attr.cy]="lastPoint()?.y" 
                r="4" 
                [attr.fill]="color" 
                stroke="white" 
                stroke-width="2" />
      </svg>
    </div>
  `,
    styles: [`
    :host { display: block; width: 100%; height: 100%; }
    .chart-container { width: 100%; height: 100%; min-height: 200px; }
    .chart-svg { width: 100%; height: 100%; overflow: visible; }
    .line-path { transition: d 0.2s ease-out; }
  `]
})
export class CryptoChartComponent {
    @Input() data: number[] = [];
    @Input() color: string = '#22c55e'; // Default green
    @Input() width: number = 600;
    @Input() height: number = 300;

    // Computed paths for SVG
    readonly linePath = computed(() => {
        return this.generatePath(this.data, false);
    });

    readonly areaPath = computed(() => {
        return this.generatePath(this.data, true);
    });

    readonly lastPoint = computed(() => {
        if (!this.data || this.data.length === 0) return null;
        const points = this.normalizeData(this.data);
        return points[points.length - 1];
    });

    private normalizeData(data: number[]): { x: number, y: number }[] {
        if (!data || data.length < 2) return [];

        const min = Math.min(...data);
        const max = Math.max(...data);
        const range = max - min || 1; // Avoid divide by zero

        // Add some padding to height (10% top and bottom)
        const padding = this.height * 0.1;
        const usableHeight = this.height - (padding * 2);

        return data.map((val, index) => {
            const x = (index / (data.length - 1)) * this.width;
            // SVG Y coordinates are inverted (0 is top)
            const normalizedY = (val - min) / range;
            const y = this.height - padding - (normalizedY * usableHeight);
            return { x, y };
        });
    }

    private generatePath(data: number[], isArea: boolean): string {
        const points = this.normalizeData(data);
        if (points.length === 0) return '';

        // Start path
        let d = `M ${points[0].x} ${points[0].y}`;

        // Simple line to point
        for (let i = 1; i < points.length; i++) {
            // Optional: Bezier curves for smoothing could go here
            d += ` L ${points[i].x} ${points[i].y}`;
        }

        if (isArea) {
            // Close the path down to the bottom
            d += ` L ${this.width} ${this.height} L 0 ${this.height} Z`;
        }

        return d;
    }
}
