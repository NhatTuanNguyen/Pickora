import "server-only";
import { createClient } from "@supabase/supabase-js";
import products from "@/data/products.json";
import articles from "@/data/articles.json";
import type { Product, Article } from "@/lib/catalog-types";
import { supabaseUrl,supabaseKey,isSupabaseConfigured } from "@/lib/config";

const sampleProducts=products as Product[];
const sampleArticles=articles as Article[];
export type Catalog={products:Product[];articles:Article[];demo:boolean};
export async function getCatalog():Promise<Catalog>{
  if(!isSupabaseConfigured)return {products:sampleProducts,articles:sampleArticles,demo:true};
  const client=createClient(supabaseUrl!,supabaseKey!,{
    auth:{persistSession:false,autoRefreshToken:false},
    global:{fetch:(input,init)=>fetch(input,{...init,next:{revalidate:300,tags:["catalog"]}})}
  });
  const [p,a]=await Promise.all([
    client.from("products").select("payload").eq("published",true).order("sort_order").order("id"),
    client.from("articles").select("payload").eq("published",true).order("sort_order").order("id")
  ]);
  if(p.error||a.error)throw new Error("Không thể tải danh mục. Vui lòng thử lại.");
  return {products:(p.data??[]).map(row=>row.payload as Product),articles:(a.data??[]).map(row=>row.payload as Article),demo:false};
}
export const getDemoProductIds=()=>sampleProducts.map(p=>p.id);
export const getDemoArticleIds=()=>sampleArticles.map(a=>a.id);
