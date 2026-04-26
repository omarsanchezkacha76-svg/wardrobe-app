import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z
  .object({
    displayName: z.string().min(2, "Name must be at least 2 characters").max(50),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export const clothingItemSchema = z.object({
  type: z.string().min(1, "Item type is required"),
  category: z.enum([
    "tops",
    "bottoms",
    "shoes",
    "outerwear",
    "accessories",
    "dresses",
    "activewear",
    "underwear",
  ]),
  brand: z.string().optional(),
  color: z.array(z.string()).min(1, "Select at least one color"),
  season: z.array(z.enum(["spring", "summer", "fall", "winter", "all"])),
  material: z.string().optional(),
  size: z.string().optional(),
  care_instructions: z.array(z.string()),
  tags: z.array(z.string()),
  affiliate_url: z
    .string()
    .url("Must be a valid URL")
    .optional()
    .or(z.literal("")),
  notes: z.string().optional(),
});

export const outfitSchema = z.object({
  name: z.string().min(1, "Outfit name is required").max(50),
  occasion: z.array(z.string()).min(1, "Select at least one occasion"),
});

export const profileSchema = z.object({
  display_name: z.string().min(2, "Name must be at least 2 characters").max(50),
  sizes_json: z.object({
    top: z.string().nullable(),
    bottom: z.string().nullable(),
    shoes: z.string().nullable(),
    dress: z.string().nullable(),
    outerwear: z.string().nullable(),
  }),
  style_prefs_json: z.object({
    styles: z.array(z.string()),
    favorite_colors: z.array(z.string()),
    favorite_brands: z.array(z.string()),
    avoid_colors: z.array(z.string()),
    budget_range: z.tuple([z.number(), z.number()]).nullable(),
  }),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
export type ClothingItemFormData = z.infer<typeof clothingItemSchema>;
export type OutfitFormData = z.infer<typeof outfitSchema>;
export type ProfileFormData = z.infer<typeof profileSchema>;
