import {ProductStatus} from "./ProductStatus";
import {UnitType} from "./UnitType";
import {ProductAttribute} from "./ProductAttribute";
import {Category} from "./Category";

export interface ProductDetail {
    id: number;
    title: string;
    shortDescription: string;
    slug: string;
    description: string;
    price: number;
    finalPrice: number;
    sku: string;
    barcode: string;
    deliveryAvailable: boolean;
    isActive: boolean;
    status: ProductStatus;
    stockQuantity: number;
    minOrderQuantity: number;
    unit: UnitType;
    images: string[];
    additionalInfo: string;
    attributes: ProductAttribute[];
    categories: Category[];
    averageRating: number;
    productFarmer: {
        id: number;
        verified: boolean;
        fullName: string;
        description: string;
        avatarUrl: string;
        contactEmail: string;
        contactPhone: string;
        farmAddress: string;
        farmName: string;
    };
}
