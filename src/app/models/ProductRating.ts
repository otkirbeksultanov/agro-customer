export interface ProductRating {
    id: number;
    rating: number;
    comment: string;
    images?: string[];
    customer: any;
    createdAt: any;
    farmerReply?: string;
    farmerReplyAt?: string;
}
