import {siteUrl} from "@/lib/config";

// Pickora admin uses Server Components/Actions only; browser JS never needs auth tokens.
export const adminCookieOptions={httpOnly:true,sameSite:"lax" as const,secure:process.env.VERCEL==="1"||siteUrl.startsWith("https://"),path:"/"};
