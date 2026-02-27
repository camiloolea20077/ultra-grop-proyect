export type Gender = 'male' | 'female' | 'other';

export type DocumentType = 'CC' | 'CE' | 'passport' | 'TI';

export interface Guest {
  fullName: string;
  birthDate: string;
  gender: Gender;
  documentType: DocumentType;
  documentNumber: string;
  email: string;
  phone: string;
}

export interface EmergencyContact {
  fullName: string;
  phone: string;
}

export const GENDER_LABELS: Record<Gender, string> = {
  male: 'Masculino',
  female: 'Femenino',
  other: 'Otro',
};

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  CC: 'Cédula de Ciudadanía',
  CE: 'Cédula de Extranjería',
  passport: 'Pasaporte',
  TI: 'Tarjeta de Identidad',
};
