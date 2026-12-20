export interface CakeShape {
  id: number;
  slug: string;
  name: string;
  shape_key: "bento" | "round" | "rectangular" | "tiered";
  subtitle: string;
  min_weight_kg: number;
  max_weight_kg: number;
  default_weight_kg: number;
  weight_step_kg: number;
  tiers: number;
  servings_per_kg: number;
  price_multiplier: number;
}

export interface CakeFilling {
  id: number;
  slug: string;
  name: string;
  flavor_profile: string;
  description: string;
  price_per_kg: number;
  sponge_color: string;
  cream_color: string;
  accent_color: string;
  tags: string[];
  is_popular: boolean;
  image_url: string | null;
}

export interface CakeDecorOption {
  id: number;
  slug: string;
  name: string;
  decor_key: string;
  description: string;
  price: number;
  is_default: boolean;
}

export type FulfillmentType = "pickup" | "delivery_georgievsk" | "delivery_kmv";
export type DripStyle = "none" | "chocolate" | "caramel" | "berry" | "white";

export interface CakePortfolioItem {
  id: number;
  slug: string;
  name: string;
  occasion: "birthday" | "kids" | "wedding" | "jubilee" | "fun" | "seasonal";
  occasion_label: string;
  description: string;
  weight_kg: number;
  approximate_price: number;
  default_cream_color: string;
  default_drip_style: DripStyle;
  default_inscription: string;
  shape_slug: string;
  filling_slug: string;
  filling_name: string;
  suggested_decor_slugs: string[];
  image_url: string | null;
  cutaway_image_url: string | null;
  expected_cutaway_filename: string;
  is_featured: boolean;
}

export interface BuilderConfig {
  shapes: CakeShape[];
  fillings: CakeFilling[];
  decor_options: CakeDecorOption[];
  delivery_fees: Record<FulfillmentType, number>;
}

export interface CakeDraft {
  shapeSlug: string;
  fillingSlug: string;
  weightKg: number;
  guestsCount: number;
  creamColor: string;
  dripStyle: DripStyle;
  decorSlugs: string[];
  inscriptionText: string;
  referenceCakeSlug: string | null;
  referenceCakeName: string | null;
  fulfillmentType: FulfillmentType;
  pickupBranchSlug: string;
  deliveryAddress: string;
  eventDate: string;
  customerName: string;
  customerPhone: string;
  customerTelegram: string;
  comment: string;
}

export interface CakeEstimate {
  basePrice: number;
  decorPrice: number;
  deliveryFee: number;
  totalMin: number;
  totalMax: number;
  servingsMin: number;
  servingsMax: number;
}

export interface OrderCreatedResponse {
  order_number: string;
  status: string;
  status_label: string;
  customer_name: string;
  event_date: string;
  fulfillment_label: string;
  pickup_branch_label: string | null;
  delivery_address: string;
  shape_name: string;
  filling_name: string;
  weight_kg: number;
  estimated_min: number;
  estimated_max: number;
  notification_sent: boolean;
  created_at: string;
}
