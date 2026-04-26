import type { Session } from "@supabase/supabase-js";

// Must stay false — __DEV__ here ships to prod if wrong build profile is used.
// To enable dev bypass: change manually in your local checkout, never commit true.
export const DEV_SKIP_AUTH = false;

export const FAKE_SESSION: Session = {
  access_token: "dev-access-token",
  refresh_token: "dev-refresh-token",
  token_type: "bearer",
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  user: {
    id: "00000000-0000-0000-0000-000000000001",
    aud: "authenticated",
    role: "authenticated",
    email: "dev@example.com",
    email_confirmed_at: new Date().toISOString(),
    phone: "",
    confirmed_at: new Date().toISOString(),
    last_sign_in_at: new Date().toISOString(),
    app_metadata: { provider: "email", providers: ["email"] },
    user_metadata: { display_name: "Dev User" },
    identities: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_anonymous: false,
  },
};
