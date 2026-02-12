import { Directive, ElementRef, Input, Renderer2, OnChanges, SimpleChanges } from '@angular/core';

@Directive({
    selector: '[appHighlightChange]',
    standalone: true
})
export class HighlightChangeDirective implements OnChanges {
    @Input() price!: number;

    constructor(private el: ElementRef, private renderer: Renderer2) { }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['price'] && !changes['price'].firstChange) {
            const prev = changes['price'].previousValue;
            const curr = changes['price'].currentValue;

            const colorClass = curr > prev ? 'flash-green' : 'flash-red';

            this.renderer.addClass(this.el.nativeElement, colorClass);

            setTimeout(() => {
                this.renderer.removeClass(this.el.nativeElement, colorClass);
            }, 500); // Animation duration
        }
    }
}
