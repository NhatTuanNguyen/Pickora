import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft,CheckCircle2,ChevronDown } from "lucide-react";
import { CATEGORY_INFO,categoryBySlug } from "@/lib/categories";
import { getCatalog } from "@/lib/catalog";
import { CatalogExplorer } from "@/components/catalog-explorer";
import { ArticleCard } from "@/components/article-card";
export const revalidate=300;
export const dynamicParams=false;
export function generateStaticParams(){return CATEGORY_INFO.map(c=>({slug:c.slug}));}
type Params={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Params):Promise<Metadata>{const {slug}=await params;const c=categoryBySlug(slug);return c?{title:c.name,description:c.description,alternates:{canonical:"/danh-muc/"+c.slug}}:{title:"Danh mục không tồn tại"}}
export default async function CategoryPage({params}:Params){
 const {slug}=await params;const category=categoryBySlug(slug);if(!category)notFound();
 const {products,articles}=await getCatalog();
 const ids=new Set(products.filter(p=>p.category===category.name).map(p=>p.id));
 const related=articles.filter(a=>a.products.some(id=>ids.has(id)));
 return <main id="main" className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-10">
 <Link href="/#categories" className="inline-flex items-center gap-2 text-sm font-semibold text-accent"><ArrowLeft size={16}/>Tất cả danh mục</Link>
 <div className="mt-4 grid gap-4 rounded-3xl border border-line bg-white p-5 md:grid-cols-[1.2fr_1fr] md:items-center sm:p-8"><div><p className="text-xs font-bold uppercase tracking-widest text-accent">Cẩm nang chọn mua</p><h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{category.name}</h1><p className="mt-3 leading-relaxed text-subtle">{category.description}</p></div><details className="group rounded-2xl bg-muted p-4"><summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-bold">3 điều cần kiểm tra trước khi mua<ChevronDown size={18} className="shrink-0 transition-transform group-open:rotate-180"/></summary><ul className="mt-3 space-y-2">{category.tips.map(t=><li key={t} className="flex gap-2 text-sm text-subtle"><CheckCircle2 className="mt-0.5 shrink-0 text-accent" size={17}/>{t}</li>)}</ul></details></div>
 <nav aria-label="Danh mục khác" className="mt-4 flex flex-wrap gap-2">{CATEGORY_INFO.map(c=><Link aria-current={c.slug===category.slug?"page":undefined} className={"rounded-lg border border-line px-3 py-2 text-xs font-semibold "+(c.slug===category.slug?"bg-ink text-white":"bg-white hover:bg-muted")} key={c.slug} href={"/danh-muc/"+c.slug}>{c.name}</Link>)}</nav>
 <CatalogExplorer key={category.slug} products={products} initialCategory={category.name} lockCategory/>
 {related.length>0&&<section className="mt-2 border-t border-line pt-7"><h2 className="text-2xl font-bold">Bài viết liên quan</h2><div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">{related.map((a,i)=><ArticleCard key={a.id} article={a} index={i}/>)}</div></section>}
 </main>
}
