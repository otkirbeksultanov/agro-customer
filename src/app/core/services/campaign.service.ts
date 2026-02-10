import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { Campaign } from '../../models/Campaign';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class CampaignService {
    private api = inject(ApiService);

    getCampaignById(id: number): Observable<Campaign> {
        return this.api.get<Campaign>(`campaigns/public/${id}`);
    }
}
