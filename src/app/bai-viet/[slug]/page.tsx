import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCatalog,getDemoArticleIds } from "@/lib/catalog";
import { isSupabaseConfigured } from "@/lib/config";
import { ArticleDetailContent } from "@/components/article-detail-content";
export const revalidate=300;
export const dynamicParams=true;
type Params={params:Promise<{slug:string}>};
export async function generateStaticParams(){return isSupabaseConfigured?[]:getDemoArticleIds().map(slug=>({slug}));}
export async function generateMetadata({params}:Params):Promise<Metadata>{const {slug}=await params;const {articles}=await getCatalog();const a=articles.find(a=>a.id===slug);return a?{title:a.title,description:a.intro,alternates:{canonical:"/bai-viet/"+a.id}}:{title:"Không tìm thấy bài viết"}}
export default async function ArticlePage({params}:Params){
 const {slug}=await params;const {articles,products}=await getCatalog();const a=articles.find(a=>a.id===slug);if(!a)notFound();
 return <main id="main" className="mx-auto max-w-6xl px-4 py-7 sm:px-8 sm:py-10"><Link href="/#guides" className="inline-flex items-center gap-2 text-sm font-semibold text-accent"><ArrowLeft size={16}/>Cẩm nang Pickora</Link>
 <ArticleDetailContent article={a} products={products}/></main>
}
