import Anthropic from "npm:@anthropic-ai/sdk";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const anthropic = new Anthropic({ apiKey: Deno.env.get("ANTHROPIC_API_KEY") });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  // Verify caller is an authenticated user — prevents open billing exploit.
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? "",
    { global: { headers: { Authorization: authHeader } } },
  );
  const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
  if (authError || !user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const { action, payload } = await req.json();

    if (action === "scan_label") {
      const { base64Image } = payload as { base64Image: string };

      const header = base64Image.slice(0, 8);
      const media_type =
        header.startsWith("iVBOR") ? "image/png"  :
        header.startsWith("UklG")  ? "image/webp" :
        header.startsWith("R0lG")  ? "image/gif"  :
        "image/jpeg";

      const response = await anthropic.messages.create({
        model: "claude-sonnet-4-6",
        max_tokens: 2048,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: media_type as any,
                  data: base64Image,
                },
              },
              {
                type: "text",
                text: `Analyze this clothing photo carefully. It may show a price tag, a sewn-in label, or the garment itself.

TASK: Extract garment information using EVERY available clue — text AND visual context.

--- READING THE LABEL ---
Extract any text you can see: brand name, size (S/M/L/XL or numeric), price, article/style number, material composition, country of origin, care symbols.

--- IDENTIFYING THE GARMENT ---
Use ALL of the following signals to determine garment type:
1. If the GARMENT IS VISIBLE (even partially): identify it by shape, silhouette, neckline, sleeves, length, fabric texture.
2. If only a SWING TAG / PRICE TAG: look at what the tag is hanging from. The shape behind the tag may reveal the garment.
3. Article code hints: Zara codes 01xxx-09xxx are typically tops; 03xxx bottoms; 06xxx shoes; 08xxx outerwear.
4. Price range hints: €15-35 → top/basic; €40-80 → trousers/dress; €80+ → outerwear/jacket.
5. Label size: tiny sewn label → underwear/t-shirt/base layer. Large woven label → denim/outerwear.
6. If brand is Zara and size is M and price ~€25: most likely a top (camiseta, camisa, top, blusa).

--- COLORS ---
Determine colors from:
1. Visible garment fabric color.
2. Color name or code printed on the label (e.g. "BLANCO", "NEGRO", "250" = white in Zara codes, "800" = black).
3. If label is white and garment not visible: output ["blanco"] as best inference.
NEVER return an empty colors array.

--- OUTPUT FORMAT ---
Return ONLY this JSON, no markdown, no explanation:
{
  "brand": "brand name or null",
  "type": "specific Spanish garment name — camiseta / camisa / blusa / top / pantalón / vaqueros / vestido / falda / sudadera / chaqueta / abrigo / shorts / zapatillas / calcetines — NEVER 'prenda de ropa'",
  "material": "e.g. 100% Algodón or null",
  "size": "M or 38 or null",
  "care_instructions": ["wash at 30°C", "do not tumble dry"],
  "colors": ["blanco"],
  "category": "tops | bottoms | shoes | outerwear | accessories | dresses | activewear | underwear",
  "confidence": 0.75
}

CRITICAL: type must ALWAYS be a specific garment name. If uncertain between two options, pick the most probable one. NEVER output "prenda de ropa" or "clothing item" or "garment".`,
              },
            ],
          },
        ],
      });

      const content = response.content[0];
      if (content.type !== "text") throw new Error("Unexpected response type");
      const jsonMatch = content.text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("No JSON found in response");
      let scanData: Record<string, unknown>;
      try {
        scanData = JSON.parse(jsonMatch[0]);
      } catch {
        throw new Error("La respuesta de la IA no tiene formato válido. Inténtalo de nuevo.");
      }

      // Search for a product image using SearchAPI.io (Google Images)
      let image_url: string | null = null;
      const brand = scanData.brand as string | null;
      const type = scanData.type as string | null;
      const color = scanData.colors?.[0] as string | undefined;
      const query = [brand, type, color].filter(Boolean).join(" ");

      if (query.length > 2) {
        try {
          const searchUrl = `https://www.searchapi.io/api/v1/search?engine=google_images&q=${encodeURIComponent(query)}&api_key=${Deno.env.get("SEARCHAPI_KEY")}`;
          const imgRes = await fetch(searchUrl);
          if (imgRes.ok) {
            const imgData = await imgRes.json();
            const first = imgData.images?.[0];
            const candidate = first?.original?.link ?? first?.thumbnail;
            if (candidate && typeof candidate === "string") {
              image_url = candidate;
            }
          }
        } catch {
          // Image search is best-effort; don't fail the whole scan
        }
      }

      const result = { ...scanData, raw_response: content.text, image_url };

      return new Response(JSON.stringify(result), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "outfit_suggestions") {
      const { wardrobeItems, profile, prompt } = payload;

      const limitedItems = [...wardrobeItems]
        .sort((a: any, b: any) => {
          const aDate = a.last_worn_at ? new Date(a.last_worn_at).getTime() : 0;
          const bDate = b.last_worn_at ? new Date(b.last_worn_at).getTime() : 0;
          return aDate - bDate;
        })
        .slice(0, 50);

      const wardrobeSummary = limitedItems.map((item: any) => ({
        id: item.id,
        type: item.type,
        category: item.category,
        brand: item.brand,
        color: item.color,
        season: item.season,
        material: item.material,
      }));

      const systemPrompt = `You are a personal stylist AI. You have access to a user's wardrobe inventory and their style preferences.
Generate 3 distinct outfit combinations from the available wardrobe items.
For any missing items needed to complete an outfit, suggest what to purchase with specific Amazon search terms.
Always return valid JSON only — no markdown, no extra text.`;

      const userPrompt = `User Style Profile:
- Preferred styles: ${profile.style_prefs_json.styles.join(", ") || "no preference"}
- Favorite colors: ${profile.style_prefs_json.favorite_colors.join(", ") || "none specified"}
- Avoid colors: ${profile.style_prefs_json.avoid_colors.join(", ") || "none"}
- Sizes: top=${profile.sizes_json.top ?? "unknown"}, bottom=${profile.sizes_json.bottom ?? "unknown"}, shoes=${profile.sizes_json.shoes ?? "unknown"}

Occasion/Request: ${prompt.occasion}
${prompt.weather ? `Weather: ${prompt.weather}` : ""}
${prompt.mood ? `Mood: ${prompt.mood}` : ""}

Available wardrobe items:
${JSON.stringify(wardrobeSummary, null, 2)}

Return exactly 3 outfit suggestions as a JSON array matching this schema:
[{
  "outfit_name": "string",
  "occasion": "string",
  "items": [{ "clothing_item_id": "uuid from the wardrobe list", "reason": "why this item works" }],
  "missing_items": [{
    "type": "string",
    "description": "string",
    "search_query": "specific Amazon search query",
    "color_suggestion": "string"
  }],
  "style_notes": "overall styling advice as a string"
}]`;

      const response = await anthropic.messages.create({
        model: "claude-sonnet-4-6",
        max_tokens: 2048,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
      });

      const content = response.content[0];
      if (content.type !== "text") throw new Error("Unexpected response type");
      const jsonMatch = content.text.match(/\[[\s\S]*\]/);
      if (!jsonMatch) throw new Error("No JSON array found in response");
      let suggestions: unknown[];
      try {
        suggestions = JSON.parse(jsonMatch[0]);
      } catch {
        throw new Error("La respuesta de la IA no tiene formato válido. Inténtalo de nuevo.");
      }

      return new Response(JSON.stringify(suggestions), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Unknown action" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
