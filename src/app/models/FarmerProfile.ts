import { AddressDto } from "./AddressDto";

export interface FarmerProfile {
    id?: number;
    userId?: string;

    officialContactFio: string;
    farmName: string;

    contactEmail: string;
    contactPhone: string;

    legalStatus: LegalStatus | null;

    iinBin: string;
    farmAddress: string;
    address?: AddressDto;

    bankName?: string;
    ibanNumber?: string;

    isVerified: boolean;
    verificationStatus: VerificationStatus;

    description?: string;
    avatarUrl?: string;

    facebook?: string;
    twitter?: string;
    linkedin?: string;
    instagram?: string;

    yearsOfExperience?: number;
    specialization?: string;
    farmSize?: string;
    productionVolume?: string;
    certification?: string;
    workingHours?: string;
    gallery?: string[];

    followersCount?: number;
    reviewsCount?: number;
    productsCount?: number;
    rating?: number;
    memberSince?: string;

    createdAt?: string;
}

export enum LegalStatus {
    IP = 'IP',
    KH = 'KH',
    TOO = 'TOO'
}

export enum VerificationStatus {
    PENDING = 'PENDING',
    APPROVED = 'APPROVED',
    REJECTED = 'REJECTED'
}
