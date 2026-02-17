import { Injectable } from '@angular/core';
import { ApiService } from "./api.service";

@Injectable({
    providedIn: 'root'
})
export class ReturnService {
    constructor(private api: ApiService) {
    }

    createReturnRequest(orderId: number, reasonType: string, description: string, files: File[]) {
        const formData = new FormData();
        formData.append('orderId', orderId.toString());
        formData.append('reasonType', reasonType);
        if (description) {
            formData.append('description', description);
        }
        if (files && files.length > 0) {
            files.forEach(file => {
                formData.append('files', file);
            });
        }
        return this.api.post('returns', formData);
    }

    getMyReturnRequests() {
        return this.api.get('returns/my');
    }

    getReturnRequestById(id: number) {
        return this.api.get(`returns/${id}`);
    }
}
