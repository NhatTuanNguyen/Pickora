import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/catalog";
import { indexing,siteUrl } from "@/lib/config";
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 if(!indexing)return [];
 const {products,articles}=await getCatalog();
 return ["","/minh-bach",...products.map(p=>"/san-pham/"+p.id),...articles.map(a=>"/bai-viet/"+a.id)].map(path=>({url:siteUrl+path}));
}
