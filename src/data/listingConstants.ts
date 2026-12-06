export const LISTING_ROOM_TYPES = [
  { id: 'SINGLE_ROOM', label: 'Single Room' },
  { id: 'DOUBLE_SHARING', label: 'Double Sharing' },
  { id: 'TRIPLE_SHARING', label: 'Triple Sharing' },
  { id: 'ENTIRE_FLAT', label: 'Entire Flat' },
  { id: 'DORMITORY', label: 'Dormitory' },
  { id: 'STUDIO', label: 'Studio' },
] as const;

export const PG_AMENITIES_LIST = [
  { id: 'power_backup', label: 'Power Back Up' },
  { id: 'lift', label: 'Lift' },
  { id: 'wifi', label: 'Wi-Fi' },
  { id: 'water_cooler', label: 'Water Cooler' },
  { id: 'fridge', label: 'Fridge' },
  { id: 'microwave', label: 'Microwave' },
  { id: 'first_aid', label: 'First Aid Kit' },
  { id: 'warden', label: 'Warden / Manager' },
  { id: 'security', label: 'Security Guard' },
  { id: 'gym', label: 'Gym' },
] as const;

export const ROOM_AMENITIES_LIST = [
  { id: 'tv', label: 'Television' },
  { id: 'bed', label: 'Single Bed' },
  { id: 'ac', label: 'AC / Heating' },
  { id: 'mattress', label: 'Mattress + Pillow' },
  { id: 'table', label: 'Table + Chair' },
  { id: 'blanket', label: 'Blanket / Quilt' },
  { id: 'cupboard', label: 'Cupboard' },
] as const;

export const PREFERRED_GUEST_OPTIONS = [
  { value: 'Both', label: 'Students & Working' },
  { value: 'Students', label: 'Students Only' },
  { value: 'Working', label: 'Working Only' },
] as const;

export const ROOM_TYPE_LABEL_MAP: Record<string, string> = {
  SINGLE_ROOM: 'Single Room',
  DOUBLE_SHARING: 'Double Sharing',
  TRIPLE_SHARING: 'Triple Sharing',
  ENTIRE_FLAT: 'Entire Flat',
  DORMITORY: 'Dormitory',
  STUDIO: 'Studio',
};
