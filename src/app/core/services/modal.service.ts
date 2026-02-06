import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ModalContent {
    title?: string;
    message: string;
    type: 'success' | 'error' | 'info' | 'warning';
    confirmLabel?: string;
    cancelLabel?: string;
    onConfirm?: () => void;
}

@Injectable({
    providedIn: 'root'
})
export class ModalService {
    private state = new BehaviorSubject<{ isOpen: boolean; content: ModalContent | null }>({
        isOpen: false,
        content: null
    });

    state$ = this.state.asObservable();

    show(content: ModalContent) {
        this.state.next({ isOpen: true, content });
    }

    showSuccess(message: string, title = 'Успешно') {
        this.show({ message, title, type: 'success' });
    }

    showError(message: string, title = 'Ошибка') {
        this.show({ message, title, type: 'error' });
    }

    showInfo(message: string, title = 'Информация') {
        this.show({ message, title, type: 'info' });
    }

    showWarning(message: string, title = 'Внимание') {
        this.show({ message, title, type: 'warning' });
    }

    close() {
        this.state.next({ isOpen: false, content: null });
    }
}
