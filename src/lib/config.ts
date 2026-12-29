export const BRAND = "Pickora";
export const siteUrl=process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const indexing = process.env.NEXT_PUBLIC_ENABLE_INDEXING === "true";
export const supabaseUrl=process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseKey=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const isSupabaseConfigured=Boolean(supabaseUrl&&supabaseKey);
