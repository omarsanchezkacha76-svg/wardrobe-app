import type { AffiliateProduct } from "@/types/ai.types";

const PARTNER_TAG = process.env.EXPO_PUBLIC_AMAZON_PARTNER_TAG ?? "";

export function buildAmazonSearchUrl(query: string, category?: string): string {
  const searchIndex = getSearchIndex(category);
  const params = new URLSearchParams({
    k: query,
    tag: PARTNER_TAG,
    ...(searchIndex && { node: searchIndex }),
  });
  return `https://www.amazon.com/s?${params.toString()}`;
}

export function buildAmazonProductUrl(asin: string): string {
  return `https://www.amazon.com/dp/${asin}?tag=${PARTNER_TAG}`;
}

function getSearchIndex(category?: string): string {
  const map: Record<string, string> = {
    tops: "1040658",
    bottoms: "1045024",
    shoes: "679337011",
    outerwear: "1040658",
    dresses: "1045024",
    accessories: "2474962011",
    activewear: "3407731",
    underwear: "1042648",
  };
  return category ? (map[category] ?? "") : "";
}

export function getMissingItemAffiliateLinks(
  searchQuery: string,
  category: string
): AffiliateProduct[] {
  return [
    {
      title: `Shop ${searchQuery} on Amazon`,
      url: buildAmazonSearchUrl(searchQuery, category),
      source: "amazon" as const,
    },
  ];
}
