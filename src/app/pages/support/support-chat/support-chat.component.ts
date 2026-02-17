import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PageBreadcrumbComponent } from "../../../shared/components/page-breadcrumb/page-breadcrumb.component";
import { SupportService, SupportTicket, ChatMessage, TicketStatus, SenderType } from '../../../core/services/support.service';
import { AuthService } from '../../../core/services/auth.service';
import { Subject, interval, takeUntil, switchMap, of } from 'rxjs';

@Component({
    selector: 'app-support-chat',
    standalone: true,
    imports: [CommonModule, FormsModule, PageBreadcrumbComponent],
    templateUrl: './support-chat.component.html',
    styleUrl: './support-chat.component.scss'
})
export class SupportChatComponent implements OnInit, OnDestroy {
    @ViewChild('scrollMe') private myScrollContainer!: ElementRef;

    tickets: SupportTicket[] = [];
    selectedTicket: SupportTicket | null = null;
    messages: ChatMessage[] = [];

    newTicketSubject = '';
    newTicketDescription = '';
    guestName = '';
    guestEmail = '';

    showCreateModal = false;
    isLoggedIn = false;
    newMessageContent = '';
    isSending = false;
    isLoadingMessages = false;
    isLoadingTickets = false;
    isMobile = false;

    private destroy$ = new Subject<void>();

    constructor(
        private supportService: SupportService,
        private authService: AuthService
    ) { }

    async ngOnInit() {
        this.checkMobile();
        window.addEventListener('resize', () => this.checkMobile());

        this.isLoggedIn = await this.authService.isAuthenticated();
        this.loadTickets();

        // Polling for messages in active ticket
        interval(4000)
            .pipe(
                takeUntil(this.destroy$),
                switchMap(() => {
                    if (this.selectedTicket) {
                        return this.supportService.getMessages(this.selectedTicket.id);
                    }
                    return of(null);
                })
            )
            .subscribe(msgs => {
                if (msgs && JSON.stringify(msgs) !== JSON.stringify(this.messages)) {
                    this.messages = msgs;
                    this.scrollToBottom();
                }
            });
    }

    ngOnDestroy() {
        this.destroy$.next();
        this.destroy$.complete();
        window.removeEventListener('resize', () => this.checkMobile());
    }

    private checkMobile() {
        this.isMobile = window.innerWidth <= 768;
    }

    loadTickets() {
        this.isLoadingTickets = true;
        this.supportService.getTickets().subscribe({
            next: (data) => {
                this.tickets = data;
                this.isLoadingTickets = false;
                if (this.tickets.length === 0 && !this.isLoggedIn) {
                    this.showCreateModal = true;
                }
            },
            error: () => {
                this.isLoadingTickets = false;
            }
        });
    }

    selectTicket(ticket: SupportTicket) {
        this.selectedTicket = ticket;
        this.isLoadingMessages = true;
        this.supportService.getMessages(ticket.id).subscribe({
            next: (msgs) => {
                this.messages = msgs;
                this.isLoadingMessages = false;
                this.scrollToBottom();
            },
            error: () => {
                this.isLoadingMessages = false;
            }
        });
    }

    createTicket() {
        if (!this.newTicketSubject.trim() || !this.newTicketDescription.trim()) return;
        if (!this.isLoggedIn && (!this.guestName.trim() || !this.guestEmail.trim())) return;

        this.supportService.createTicket(
            this.newTicketSubject,
            this.newTicketDescription,
            this.isLoggedIn ? undefined : this.guestName,
            this.isLoggedIn ? undefined : this.guestEmail
        ).subscribe({
            next: (ticket) => {
                if (this.isLoggedIn) {
                    this.tickets.unshift(ticket);
                } else {
                    this.tickets = [ticket];
                }
                this.selectTicket(ticket);
                this.showCreateModal = false;
                this.newTicketSubject = '';
                this.newTicketDescription = '';
            }
        });
    }

    sendMessage() {
        if (!this.newMessageContent.trim() || !this.selectedTicket || this.isSending) return;

        const content = this.newMessageContent.trim();
        this.newMessageContent = '';
        this.isSending = true;

        this.supportService.sendMessage(this.selectedTicket.id, content).subscribe({
            next: (msg) => {
                this.messages.push(msg);
                this.isSending = false;
                this.scrollToBottom();
            },
            error: () => {
                this.isSending = false;
            }
        });
    }

    scrollToBottom(): void {
        setTimeout(() => {
            try {
                if (this.myScrollContainer) {
                    this.myScrollContainer.nativeElement.scrollTop = this.myScrollContainer.nativeElement.scrollHeight;
                }
            } catch (err) { }
        }, 100);
    }

    getStatusClass(status: TicketStatus): string {
        switch (status) {
            case TicketStatus.OPEN: return 'bg-info text-dark';
            case TicketStatus.IN_PROGRESS: return 'bg-warning text-dark';
            case TicketStatus.RESOLVED: return 'bg-success text-white';
            case TicketStatus.CLOSED: return 'bg-secondary text-white';
            default: return 'bg-light text-dark';
        }
    }

    getStatusText(status: TicketStatus): string {
        switch (status) {
            case TicketStatus.OPEN: return 'Открыт';
            case TicketStatus.IN_PROGRESS: return 'В работе';
            case TicketStatus.RESOLVED: return 'Решен';
            case TicketStatus.CLOSED: return 'Закрыт';
            default: return status;
        }
    }

    isValidEmail(email: string): boolean {
        const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        return re.test(String(email).toLowerCase());
    }

    isUser(type: SenderType): boolean {
        return type === SenderType.USER;
    }
}
