export interface Birth {
  id?: number;
  birthDate: string; // Using string for LocalDate from backend
  animalBarcode?: string;
  images?: string; // JSON string of all image URLs
  defaultImage?: string; // Path to default image for list display
  creationDate?: string; // Using string for LocalDateTime from backend
}

export interface BirthCreateRequest {
  birthDate: string;
  images?: File[]; // Image files to upload
  // Animal data
  animalType: string;
  animalAge: number;
  animalGender: string;
  animalWeight: number;
  animalHealthStatus: string;
}
