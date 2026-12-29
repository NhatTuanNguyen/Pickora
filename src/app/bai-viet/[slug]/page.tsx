import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen } from "lucide-react";
import { getCatalog,getDemoArticleIds } from "@/lib/catalog";
import { isSupabaseConfigured } from "@/lib/config";
import { ProductCard } from "@/components/product-card";
export const revalidate=300;
export const dynamicParams=true;
type Params={params:Promise<{slug:string}>};
export async function generateStaticParams(){return isSupabaseConfigured?[]:getDemoArticleIds().map(slug=>({slug}));}
export async function generateMetadata({params}:Params):Promise<Metadata>{const {slug}=await params;const {articles}=await getCatalog();const a=articles.find(a=>a.id===slug);return a?{title:a.title,description:a.intro,alternates:{canonical:"/bai-viet/"+a.id}}:{title:"Không tìm thấy bài viết"}}
export default async function ArticlePage({params}:Params){
 const {slug}=await params;const {articles,products}=await getCatalog();const a=articles.find(a=>a.id===slug);if(!a)notFound();
 return <main id="main" className="mx-auto max-w-6xl px-4 py-7 sm:px-8 sm:py-10"><Link href="/#guides" className="inline-flex items-center gap-2 text-sm font-semibold text-accent"><ArrowLeft size={16}/>Cẩm nang Pickora</Link>
 <article className="editorial mx-auto mt-6 max-w-3xl rounded-3xl border border-line bg-white p-5 sm:p-10"><div className="flex gap-2 text-sm font-semibold text-accent"><BookOpen size={18}/>{a.category} · {a.time} đọc</div><h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-5xl">{a.title}</h1><p className="mt-5 !text-lg">{a.intro}</p><div className="rounded-xl bg-blue-50 p-4 text-sm text-ink">Hướng dẫn chọn mua theo tiêu chí; không phải đánh giá đã dùng thực tế nếu chưa được ghi rõ.</div>{a.points.map(([title,body])=><section key={title}><h2>{title}</h2><p>{body}</p></section>)}</article>
 {products.some(p=>a.products.includes(p.id))&&<section className="mt-10"><h2 className="text-2xl font-bold">Sản phẩm liên quan</h2><div className="mt-5 grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 lg:grid-cols-4">{products.filter(p=>a.products.includes(p.id)).map(p=><ProductCard key={p.id} product={p}/>)}</div></section>}</main>
}
