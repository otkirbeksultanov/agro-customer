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

    bankName?: string;
    ibanNumber?: string;

    isVerified: boolean;
    verificationStatus: VerificationStatus;

    description?: string;

    createdAt?: string;

    avatarUrl?: string;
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
