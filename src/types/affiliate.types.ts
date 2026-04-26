export interface AffiliateLink {
  id: string;
  category: string;
  brand_keyword: string | null;
  amazon_asin: string | null;
  custom_url: string | null;
  commission_type: "amazon" | "manual" | "rakuten";
  description: string | null;
  is_active: boolean;
  created_at: string;
}
