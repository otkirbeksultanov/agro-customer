import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalService } from '../../../core/services/modal.service';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-message-modal',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './message-modal.component.html',
    styleUrls: ['./message-modal.component.css']
})
export class MessageModalComponent implements OnInit, OnDestroy {
    isVisible = false;
    content: any = null;
    private sub = new Subscription();

    constructor(private modalService: ModalService) { }

    ngOnInit() {
        this.sub = this.modalService.state$.subscribe(state => {
            this.isVisible = state.isOpen;
            this.content = state.content;
        });
    }

    ngOnDestroy() {
        this.sub.unsubscribe();
    }

    close() {
        this.modalService.close();
    }

    confirm() {
        if (this.content?.onConfirm) {
            this.content.onConfirm();
        }
        this.close();
    }

    getIconClass(type: string): string {
        switch (type) {
            case 'success': return 'bx bxs-check-circle text-success';
            case 'error': return 'bx bxs-error-circle text-danger';
            case 'warning': return 'bx bxs-error text-warning';
            default: return 'bx bxs-info-circle text-info';
        }
    }
}
