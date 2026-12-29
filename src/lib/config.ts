export const BRAND = "Pickora";

export function normalizeSiteUrl(value:string|undefined):string|null{
 if(!value)return null;
 try{
  const url=new URL(value.trim());
  if(url.username||url.password||url.search||url.hash||url.pathname!=="/")return null;
  if(url.protocol==="https:"||(url.protocol==="http:"&&["localhost","127.0.0.1","[::1]"].includes(url.hostname)))return url.origin;
 }catch{/* Invalid site origin; use safe local/noindex defaults. */}
 return null;
}
export const siteUrl=normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL)??"http://localhost:3000";
export const supabaseUrl=process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseKey=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const isSupabaseConfigured=Boolean(supabaseUrl&&supabaseKey);
export function canIndexCatalog(enabled:string|undefined,configured:boolean,siteOrigin:string){
 return enabled==="true"&&configured&&normalizeSiteUrl(siteOrigin)?.startsWith("https://")===true;
}
export const indexing=canIndexCatalog(process.env.NEXT_PUBLIC_ENABLE_INDEXING,isSupabaseConfigured,siteUrl);
