export type RoomType = 'single' | 'double' | 'suite' | 'deluxe' | 'family';

export type RoomLocation =
  | 'ocean_view'
  | 'garden_view'
  | 'city_view'
  | 'pool_view'
  | 'mountain_view';

export interface Room {
  id: string;
  hotelId: string;
  type: RoomType;
  baseCost: number;
  taxes: number;
  location: RoomLocation;
  capacity: number;
  enabled: boolean;
  amenities: string[];
}

export type CreateRoomDto = Omit<Room, 'id' | 'enabled'>;
export type UpdateRoomDto = Partial<CreateRoomDto>;

export const ROOM_TYPE_LABELS: Record<RoomType, string> = {
  single: 'Individual',
  double: 'Doble',
  suite: 'Suite',
  deluxe: 'Deluxe',
  family: 'Familiar',
};

export const ROOM_LOCATION_LABELS: Record<RoomLocation, string> = {
  ocean_view: 'Vista al Mar',
  garden_view: 'Vista al Jardín',
  city_view: 'Vista a la Ciudad',
  pool_view: 'Vista a la Piscina',
  mountain_view: 'Vista a la Montaña',
};
