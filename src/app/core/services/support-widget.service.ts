import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class SupportWidgetService {
    private toggleWidgetSource = new Subject<void>();
    toggleWidget$ = this.toggleWidgetSource.asObservable();

    openWidget() {
        this.toggleWidgetSource.next();
    }
}
