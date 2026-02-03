import { Component, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-utility-bar',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './utility-bar.component.html',
    styleUrl: './utility-bar.component.scss'
})
export class UtilityBarComponent {
    
    languages = ['Русский', 'Қазақша', 'English'];
    currencies = ['KZT', 'RUB', 'USD'];
    
    selectedLanguage = 'Русский';
    selectedCurrency = 'KZT';
    
    langOpen = false;
    currOpen = false;

    constructor(private eRef: ElementRef) {}

    @HostListener('document:click', ['$event'])
    clickout(event: any) {
        if (!this.eRef.nativeElement.contains(event.target)) {
            this.langOpen = false;
            this.currOpen = false;
        }
    }

    toggleLang(event: Event) {
        event.stopPropagation();
        this.langOpen = !this.langOpen;
        this.currOpen = false;
    }

    toggleCurr(event: Event) {
        event.stopPropagation();
        this.currOpen = !this.currOpen;
        this.langOpen = false;
    }

    selectLang(lang: string) {
        this.selectedLanguage = lang;
        this.langOpen = false;
    }

    selectCurr(curr: string) {
        this.selectedCurrency = curr;
        this.currOpen = false;
    }
}
