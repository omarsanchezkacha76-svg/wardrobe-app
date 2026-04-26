import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { buildAmazonProductUrl, buildAmazonSearchUrl } from "@/lib/amazon";
import type { AffiliateLink } from "@/types/affiliate.types";
import type { AffiliateProduct } from "@/types/ai.types";

export function useAffiliateLinks(category: string, brandKeyword?: string) {
  return useQuery({
    queryKey: ["affiliate_links", category, brandKeyword],
    queryFn: async (): Promise<AffiliateProduct[]> => {
      let query = supabase
        .from("affiliate_links")
        .select("*")
        .eq("category", category)
        .eq("is_active", true);

      const { data, error } = await query;
      if (error) throw error;

      return (data as AffiliateLink[]).map((link) => ({
        title: link.description ?? `${link.category} item`,
        asin: link.amazon_asin ?? undefined,
        url: link.amazon_asin
          ? buildAmazonProductUrl(link.amazon_asin)
          : link.custom_url ?? buildAmazonSearchUrl(link.category),
        source: link.commission_type === "amazon" ? "amazon" : "manual",
      }));
    },
    enabled: !!category,
  });
}
