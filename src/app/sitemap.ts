import type { MetadataRoute } from "next";
import { CATEGORY_INFO } from "@/lib/categories";
import { getCatalog } from "@/lib/catalog";
import { indexing,siteUrl } from "@/lib/config";
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 if(!indexing)return [];
 const {products,articles}=await getCatalog();
 return ["","/minh-bach","/goi-y",...CATEGORY_INFO.map(c=>"/danh-muc/"+c.slug),...products.map(p=>"/san-pham/"+p.id),...articles.map(a=>"/bai-viet/"+a.id)].map(path=>({url:siteUrl+path}));
}
