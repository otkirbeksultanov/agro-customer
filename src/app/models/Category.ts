export interface Category {
    id: number;
    name: string;
    description?: string;
    imageUrl?: string;
    parentId: number;
}
