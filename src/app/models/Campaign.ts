import { ProductListResponse } from './ProductResponse';

export interface Campaign {
    id: number;
    name: string;
    shortDescription?: string;
    imageUrl?: string;
    bannerUrl?: string;
    discountPercent: number;
    startDate: string;
    endDate: string;
    active: boolean;
    type: string;
    products: ProductListResponse[];
}
