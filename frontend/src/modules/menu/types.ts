export interface MenuCategory {
  id: number;
  slug: string;
  name: string;
  group: "pastry" | "drinks" | "kitchen";
  subtitle: string;
  badge_text: string;
}

export interface BranchAvailability {
  branch_slug: string;
  branch_label: string;
  is_available: boolean;
  effective_price: number;
  note: string;
}

export interface MenuItem {
  id: number;
  slug: string;
  name: string;
  description: string;
  price: number;
  display_price: number;
  weight_or_volume: string;
  category_slug: string;
  category_name: string;
  availability_kind: "showcase" | "to_order" | "preorder" | "seasonal";
  availability_label: string;
  tags: string[];
  is_featured: boolean;
  is_available_here: boolean;
  branch_note: string;
  image_url: string | null;
  expected_image_filename: string;
  branch_status: BranchAvailability[];
}

export interface MenuCatalogResponse {
  branch: string | null;
  categories: MenuCategory[];
  items: MenuItem[];
}
