export interface Branch {
  id: number;
  slug: string;
  name: string;
  short_label: string;
  format_type: "pastry_shop" | "full_cafe";
  format_label: string;
  address: string;
  landmark: string;
  phone: string;
  working_hours: string;
  tagline: string;
  description: string;
  features: string[];
  seats_count: number;
  average_check: number;
  rating: string;
  yandex_maps_url: string;
  twogis_url: string;
  telegram_url: string;
  instagram_handle: string;
  latitude: number;
  longitude: number;
  image_url: string | null;
  secondary_image_url: string | null;
  is_cake_pickup_available: boolean;
}
