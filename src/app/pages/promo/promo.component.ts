import { Component, OnInit, inject, signal, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CampaignService } from '../../core/services/campaign.service';
import { Campaign } from '../../models/Campaign';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { PageBreadcrumbComponent } from '../../shared/components/page-breadcrumb/page-breadcrumb.component';

@Component({
    selector: 'app-promo',
    standalone: true,
    imports: [CommonModule, RouterModule, ProductCardComponent, PageBreadcrumbComponent],
    templateUrl: './promo.component.html',
    styleUrl: './promo.component.css'
})
export class PromoComponent implements OnInit, OnDestroy {
    private route = inject(ActivatedRoute);
    private campaignService = inject(CampaignService);

    campaign = signal<Campaign | null>(null);
    loading = signal(true);
    error = signal<string | null>(null);

    timeLeft = signal<{ days: number, hours: number, minutes: number, seconds: number } | null>(null);
    isComingSoon = signal(false);
    private timerInterval: any;

    ngOnInit(): void {
        this.route.paramMap.subscribe(params => {
            const id = params.get('id');
            if (id) {
                this.loadCampaign(+id);
            } else {
                this.error.set('Акция не найдена');
                this.loading.set(false);
            }
        });
    }

    ngOnDestroy(): void {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
    }

    loadCampaign(id: number): void {
        this.campaignService.getCampaignById(id).subscribe({
            next: (data) => {
                this.campaign.set(data);
                this.loading.set(false);
                this.startTimer(data.startDate, data.endDate);
            },
            error: (err) => {
                console.error('Error loading campaign:', err);
                this.error.set('Ошибка загрузки акции. Пожалуйста, попробуйте позже.');
                this.loading.set(false);
            }
        });
    }

    startTimer(startDateStr: string, endDateStr: string): void {
        const startDate = new Date(startDateStr).getTime();
        const endDate = new Date(endDateStr).getTime();

        const updateTimer = () => {
            const now = new Date().getTime();
            let targetDate: number;

            if (now < startDate) {
                this.isComingSoon.set(true);
                targetDate = startDate;
            } else if (now < endDate) {
                this.isComingSoon.set(false);
                targetDate = endDate;
            } else {
                this.timeLeft.set(null);
                if (this.timerInterval) clearInterval(this.timerInterval);
                return;
            }

            const distance = targetDate - now;

            this.timeLeft.set({
                days: Math.floor(distance / (1000 * 60 * 60 * 24)),
                hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
                minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
                seconds: Math.floor((distance % (1000 * 60)) / 1000)
            });
        };

        updateTimer();
        this.timerInterval = setInterval(updateTimer, 1000);
    }
}
