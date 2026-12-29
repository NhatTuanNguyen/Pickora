import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCatalog,getDemoProductIds } from "@/lib/catalog";
import { ProductDetailContent } from "@/components/product-detail-content";
import { isSupabaseConfigured } from "@/lib/config";
export const revalidate=300;
export const dynamicParams=true;
export async function generateStaticParams(){return isSupabaseConfigured?[]:getDemoProductIds().map(slug=>({slug}));}
type Params={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Params):Promise<Metadata>{
 const {slug}=await params;const {products}=await getCatalog();const p=products.find(p=>p.id===slug);
 return p?{title:p.name,description:p.description,alternates:{canonical:"/san-pham/"+p.id}}:{title:"Không tìm thấy sản phẩm"};
}
export default async function ProductPage({params}:Params){
 const {slug}=await params;const {products,articles}=await getCatalog();const p=products.find(p=>p.id===slug);if(!p)notFound();
 return <main id="main" className="mx-auto max-w-6xl px-4 py-7 sm:px-8 sm:py-10">
 <Link href="/#catalog" className="inline-flex items-center gap-2 text-sm font-semibold text-accent"><ArrowLeft size={16}/>Tất cả phụ kiện</Link>
 <ProductDetailContent product={p} articles={articles}/>
 </main>
}
