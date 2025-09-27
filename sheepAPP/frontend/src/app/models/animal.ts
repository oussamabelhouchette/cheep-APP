export interface Animal {
  id?: number;
  name: string;
  type: string;
  birthDate: string; // Using string for LocalDate from backend
  gender: string;
  weight: number;
  healthStatus: string;
}
