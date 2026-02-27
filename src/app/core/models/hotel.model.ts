export interface Hotel {
  id: string;
  name: string;
  description: string;
  city: string;
  address: string;
  stars: number;
  imageUrl?: string;
  enabled: boolean;
  createdAt: string;
}

export type CreateHotelDto = Omit<Hotel, 'id' | 'createdAt' | 'enabled'>;
export type UpdateHotelDto = Partial<CreateHotelDto>;
