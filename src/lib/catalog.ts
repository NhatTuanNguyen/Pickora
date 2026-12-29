import "server-only";
import { cache } from "react";
import { productSchema,articleSchema } from "@/lib/validation";
import { createClient } from "@supabase/supabase-js";
import products from "@/data/products.json";
import articles from "@/data/articles.json";
import type { Product, Article } from "@/lib/catalog-types";
import { supabaseUrl,supabaseKey,isSupabaseConfigured } from "@/lib/config";

const sampleProducts=products as Product[];
const sampleArticles=articles as Article[];
export type Catalog={products:Product[];articles:Article[];demo:boolean};
export const getCatalog=cache(async ():Promise<Catalog>=>{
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
  const products=(p.data??[]).flatMap(row=>{const result=productSchema.safeParse(row.payload);return result.success?[result.data]:[]});
  const articles=(a.data??[]).flatMap(row=>{const result=articleSchema.safeParse(row.payload);return result.success?[result.data]:[]});
  if(products.length!==(p.data??[]).length||articles.length!==(a.data??[]).length)console.warn("Pickora: malformed published catalog rows skipped.");
  return {products,articles,demo:false};
});
export const getDemoProductIds=()=>sampleProducts.map(p=>p.id);
export const getDemoArticleIds=()=>sampleArticles.map(a=>a.id);

// A shared comparison needs current publication state, not a cached full catalog.
// Fetch only the selected ids, using the anonymous role; no article query.
export async function getComparisonProducts(ids:string[]):Promise<Product[]>{
 if(!ids.length)return [];
 if(!isSupabaseConfigured)return sampleProducts.filter(p=>ids.includes(p.id));
 const client=createClient(supabaseUrl!,supabaseKey!,{
  auth:{persistSession:false,autoRefreshToken:false},
  global:{fetch:(input,init)=>fetch(input,{...init,cache:"no-store"})}
 });
 const {data,error}=await client.from("products").select("payload").eq("published",true).in("id",ids);
 if(error)throw new Error("Không thể tải bảng so sánh. Vui lòng thử lại.");
 return (data??[]).flatMap(row=>{const result=productSchema.safeParse(row.payload);return result.success?[result.data]:[]});
}
