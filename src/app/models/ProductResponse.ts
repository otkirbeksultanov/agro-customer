export interface ProductListResponse {
  id: number;
  title: string;
  price: number;
  finalPrice: number;
  mainImage: string;
  slug: string;
  averageRating: number;
  unit: string;
  sku: string;
  stockQuantity: number;
  minOrderQuantity: number;
  categories: CategoryInfo[];
  farmName: string;
  farmerId: number;
  listingType?: { id: number, code: string, name: string };
  availableFrom?: string;
}

export interface CategoryInfo {
  id: number;
  name: string;
  parentId: number | null;
}
