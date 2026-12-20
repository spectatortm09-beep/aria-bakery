export interface ReviewItem {
  id: number;
  author_name: string;
  rating: number;
  source: "yandex" | "2gis" | "telegram" | "instagram";
  source_label: string;
  text: string;
  highlight_tag: string;
  published_label: string;
  branch_label: string;
}
