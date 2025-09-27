export interface Animal {
  id?: number;
  barcode?: string; // Auto-generated, read-only
  name: string;
  type: string;
  age: number;
  gender: string; // "Female" or "Male"
  ownershipType: string; // "غنمي" (Owned) or "مشري" (Purchased)
  weight: number;
  healthStatus: string;
}
