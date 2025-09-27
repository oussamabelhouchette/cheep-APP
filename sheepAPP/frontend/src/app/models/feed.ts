export interface Feed {
  id?: number;
  name: string;
  type: string; // e.g., "Hay", "Grain", "Supplements"
  stockQuantity: number; // in kg or other unit
  unitPrice: number;
  supplier: string;
}
