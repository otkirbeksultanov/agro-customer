export interface AddressDto {
    id: number;
    street: string;
    latitude: number;
    longitude: number;
    notes?: string;
    default: boolean;
}
