import {AfterViewInit, Component, ElementRef, OnDestroy} from '@angular/core';

@Component({
    selector: 'app-utility-bar',
    imports: [
    ],
    templateUrl: './utility-bar.component.html',
    styleUrl: './utility-bar.component.scss'
})
export class UtilityBarComponent implements AfterViewInit, OnDestroy {
    constructor(private el: ElementRef) {}

    ngAfterViewInit(): void {
        const selects = $(this.el.nativeElement).find('.select_js');
        (selects as any).niceSelect();
    }

    ngOnDestroy(): void {
        const selects = $(this.el.nativeElement).find('.select_js');
        (selects as any).niceSelect('destroy');
    }
}
