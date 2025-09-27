export interface Birth {
  id?: number;
  birthDate: string; // Using string for LocalDate from backend
  animalBarcode?: string;
  creationDate?: string; // Using string for LocalDateTime from backend
}

export interface BirthCreateRequest {
  birthDate: string;
  // Animal data
  animalType: string;
  animalAge: number;
  animalGender: string;
  animalWeight: number;
  animalHealthStatus: string;
}
