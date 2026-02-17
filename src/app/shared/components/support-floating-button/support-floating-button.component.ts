import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SupportService, SupportTicket, ChatMessage, TicketStatus, SenderType } from '../../../core/services/support.service';
import { AuthService } from '../../../core/services/auth.service';
import { Subject, interval, takeUntil, switchMap, of } from 'rxjs';

import { SupportWidgetService } from '../../../core/services/support-widget.service';

@Component({
  selector: 'app-support-floating-button',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: 'support-floating-button.component.html',
  styleUrl: 'support-floating-button.component.scss'
})
export class SupportFloatingButtonComponent implements OnInit, OnDestroy {
  @ViewChild('scrollMe') private myScrollContainer!: ElementRef;

  isOpen = false;
  isLoggedIn = false;
  isLoadingTickets = false;
  isLoadingMessages = false;
  isSending = false;

  tickets: SupportTicket[] = [];
  selectedTicket: SupportTicket | null = null;
  messages: ChatMessage[] = [];

  // Form data
  newTicketSubject = '';
  newTicketDescription = '';
  guestName = '';
  guestEmail = '';
  newMessageContent = '';

  showCreateForm = false;
  private destroy$ = new Subject<void>();

  constructor(
    private supportService: SupportService,
    private authService: AuthService,
    private widgetService: SupportWidgetService
  ) { }

  async ngOnInit() {
    this.isLoggedIn = await this.authService.isAuthenticated();

    // Listen for external open requests
    this.widgetService.toggleWidget$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        if (!this.isOpen) {
          this.toggleChat();
        }
      });

    // Polling for messages if chat is open and a ticket is selected
    interval(4000)
      .pipe(
        takeUntil(this.destroy$),
        switchMap(() => {
          if (this.isOpen && this.selectedTicket) {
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
  }

  toggleChat() {
    this.isOpen = !this.isOpen;
    if (this.isOpen && this.tickets.length === 0) {
      this.loadTickets();
    }
  }

  loadTickets() {
    this.isLoadingTickets = true;
    this.supportService.getTickets().subscribe({
      next: (data) => {
        this.tickets = data;
        this.isLoadingTickets = false;
        if (this.tickets.length === 0 && !this.selectedTicket) {
          this.showCreateForm = true;
        }
      },
      error: () => this.isLoadingTickets = false
    });
  }

  selectTicket(ticket: SupportTicket) {
    this.selectedTicket = ticket;
    this.showCreateForm = false;
    this.loadMessages(ticket.id);
  }

  loadMessages(ticketId: number) {
    this.isLoadingMessages = true;
    this.supportService.getMessages(ticketId).subscribe({
      next: (msgs) => {
        this.messages = msgs;
        this.isLoadingMessages = false;
        this.scrollToBottom();
      },
      error: () => this.isLoadingMessages = false
    });
  }

  backToList() {
    this.selectedTicket = null;
    this.showCreateForm = false;
    this.loadTickets();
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
        this.tickets.unshift(ticket);
        this.selectTicket(ticket);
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
      error: () => this.isSending = false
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

  getStatusText(status: TicketStatus): string {
    switch (status) {
      case TicketStatus.OPEN: return 'Открыт';
      case TicketStatus.IN_PROGRESS: return 'В работе';
      case TicketStatus.RESOLVED: return 'Решен';
      case TicketStatus.CLOSED: return 'Закрыт';
      default: return status;
    }
  }

  getStatusClass(status: TicketStatus): string {
    switch (status) {
      case TicketStatus.OPEN: return 'status-open';
      case TicketStatus.IN_PROGRESS: return 'status-progress';
      case TicketStatus.RESOLVED: return 'status-resolved';
      case TicketStatus.CLOSED: return 'status-closed';
      default: return '';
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
