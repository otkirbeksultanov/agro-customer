import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';

export enum TicketStatus {
    OPEN = 'OPEN',
    IN_PROGRESS = 'IN_PROGRESS',
    RESOLVED = 'RESOLVED',
    CLOSED = 'CLOSED'
}

export enum SenderType {
    USER = 'USER',
    SUPPORT = 'SUPPORT'
}

export interface SupportTicket {
    id: number;
    userId?: string;
    userName: string;
    guestEmail?: string;
    userType: string;
    subject: string;
    description: string;
    status: TicketStatus;
    assignedAdminName?: string;
    createdAt: string;
    updatedAt: string;
}

export interface ChatMessage {
    id: number;
    ticketId: number;
    senderId: string;
    senderName: string;
    senderType: SenderType;
    content: string;
    imageUrl?: string;
    read: boolean;
    createdAt: string;
}

@Injectable({
    providedIn: 'root'
})
export class SupportService {
    constructor(private api: ApiService) { }

    getTickets(): Observable<SupportTicket[]> {
        return this.api.get<SupportTicket[]>('support/tickets', { userType: 'CUSTOMER' });
    }

    getTicket(id: number): Observable<SupportTicket> {
        return this.api.get<SupportTicket>(`support/tickets/${id}`);
    }

    createTicket(subject: string, description: string, name?: string, email?: string): Observable<SupportTicket> {
        const body: any = { subject, description };
        if (name) body.name = name;
        if (email) body.email = email;
        return this.api.post<SupportTicket>('support/tickets', body);
    }

    getMessages(ticketId: number): Observable<ChatMessage[]> {
        return this.api.get<ChatMessage[]>(`support/tickets/${ticketId}/messages`);
    }

    sendMessage(ticketId: number, content: string, imageUrl?: string): Observable<ChatMessage> {
        return this.api.post<ChatMessage>(`support/tickets/${ticketId}/messages`, { content, imageUrl });
    }
}
