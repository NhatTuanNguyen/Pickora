import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ListChecks, CheckCircle2, Scale, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CategoryDirectory } from "@/components/category-directory";
import { CatalogExplorer } from "@/components/catalog-explorer";
import { ArticleCard } from "@/components/article-card";
import { getCatalog } from "@/lib/catalog";
export const revalidate=300;
export default async function Home(){
 const {products,articles,demo}=await getCatalog();
 return <main id="main">
 <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-8 sm:pt-9">
 <div className="grid overflow-hidden rounded-[28px] border border-line bg-white md:grid-cols-[1fr_1.02fr] md:items-center">
  <div className="px-5 pb-5 pt-6 sm:px-10 sm:py-12 lg:p-12"><span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-accent"><CheckCircle2 size={15}/> HƯỚNG DẪN MUA SẮM THÔNG MINH</span>
   <h1 className="mt-5 text-[clamp(2.1rem,4.7vw,4.1rem)] font-extrabold leading-[1.04] tracking-[-.065em]">Chọn đúng.<br/>Mua <span className="text-accent">thông minh.</span></h1><p className="mt-3 max-w-lg text-[15px] leading-relaxed text-subtle sm:text-lg">Tìm phụ kiện công nghệ hợp nhu cầu và ngân sách. So sánh điều quan trọng, cân nhắc ưu nhược điểm trước khi mua.</p>
   <div className="mt-5 flex flex-wrap gap-2.5 sm:gap-3"><Button variant="accent" className="min-h-12 px-5" asChild><Link href="#catalog">Khám phá ngay <ArrowUpRight size={17}/></Link></Button><Button variant="outline" className="min-h-12" asChild><Link href="/goi-y"><ListChecks size={17}/> Gợi ý theo nhu cầu</Link></Button></div>
  </div>
  <div className="px-4 pb-4 md:py-4 md:pr-4 md:pl-0"><Image src="/images/hero.svg" alt="Minh họa không gian làm việc công nghệ" width={660} height={438} priority unoptimized className="max-h-[180px] w-full rounded-[22px] object-cover object-center sm:max-h-none"/></div>
 </div>
 <div className="mt-3 grid grid-cols-3 gap-1.5 sm:gap-2">{[{Icon:CheckCircle2,label:"Tiêu chí cụ thể",body:"Lựa chọn đúng nhu cầu."},{Icon:Scale,label:"So sánh dễ hiểu",body:"Không bỏ qua nhược điểm."},{Icon:ShieldCheck,label:"Minh bạch liên kết",body:"Rõ nguồn và lợi ích thương mại."}].map(({Icon,label,body})=><div key={label} className="flex flex-col items-center gap-1.5 rounded-xl border border-line bg-white p-2 text-center sm:flex-row sm:gap-3 sm:p-4 sm:text-left"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-muted text-accent sm:h-10 sm:w-10"><Icon size={21}/></span><div><p className="text-[11px] font-bold leading-tight sm:text-sm">{label}</p><p className="hidden text-xs text-subtle sm:block">{body}</p></div></div>)}</div>
 {demo&&<div className="mt-4 rounded-xl border border-amber-200 bg-warm px-4 py-3 text-sm text-amber-900"><b>Bản mẫu:</b> Ngân sách chỉ minh họa, mẫu cụ thể có nguồn hãng. Chưa có mã affiliate thật.</div>}
 <CategoryDirectory products={products}/>
 <CatalogExplorer products={products}/>
 <section id="guides" aria-labelledby="guide-title" className="border-t border-line pb-14 pt-10">
  <p className="mb-1 text-xs font-bold uppercase tracking-[.16em] text-accent">Cẩm nang Pickora</p><h2 id="guide-title" className="text-3xl font-extrabold sm:text-4xl">Đọc trước khi chọn.</h2><p className="mt-2 text-subtle">Giải đáp vấn đề thực tế trong công việc và cuộc sống.</p>
  <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">{articles.map((a,i)=><ArticleCard key={a.id} article={a} index={i}/>)}</div>{!articles.length&&<p className="mt-6 text-subtle">Chưa có bài viết được xuất bản.</p>}
 </section>
 <aside className="mb-12 flex flex-col gap-4 rounded-3xl bg-ink px-6 py-8 text-white sm:flex-row sm:items-center sm:justify-between sm:p-9"><div><span className="text-sm font-bold text-blue-200">Mua có căn cứ</span><h2 className="mt-2 text-2xl font-extrabold">Thông tin minh bạch, quyết định là của bạn.</h2><p className="mt-2 max-w-2xl text-sm leading-relaxed text-blue-100">Pickora phân biệt thông tin minh họa, trải nghiệm thực tế và liên kết tiếp thị. Không cam kết giá bán tại thời điểm mua.</p></div><Button variant="outline" className="shrink-0 self-start sm:self-center" asChild><Link href="/minh-bach">Chính sách minh bạch</Link></Button></aside>
 </section></main>
}
