import { ProductStatus } from "./ProductStatus";
import { UnitType } from "./UnitType";
import { ProductAttribute } from "./ProductAttribute";
import { Category } from "./Category";

export interface ProductImage {
    id: number;
    url: string;
    isPrimary: boolean;
}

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
    availableFrom?: string;
    unit: UnitType;
    images: ProductImage[];
    additionalInfo: string;
    attributes: ProductAttribute[];
    categories: Category[];
    productType?: { id: number, code: string, name: string };
    listingType?: { id: number, code: string, name: string };
    averageRating: number;
    productFarmer: {
        id: number;
        fullName: string;
        officialContactFio: string;
        farmName: string;
        contactEmail: string;
        contactPhone: string;
        farmAddress: string;
        description: string;
        avatarUrl: string;
        isVerified: boolean;
        verificationStatus: string;
        legalStatus?: string;
        iinBin?: string;
        yearsOfExperience?: number;
        specialization?: string;
        farmSize?: string;
        productionVolume?: string;
        certification?: string;
        workingHours?: string;
        gallery?: string[];
        rating?: number;
        reviewsCount?: number;
        followersCount?: number;
        productsCount?: number;
        facebook?: string;
        twitter?: string;
        linkedin?: string;
        instagram?: string;
        memberSince?: string;
    };
}
