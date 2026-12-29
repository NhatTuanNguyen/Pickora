import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Info, Store, ExternalLink } from "lucide-react";
import { SaveProduct } from "@/components/save-product";
import { Button } from "@/components/ui/button";
import { getCatalog,getDemoProductIds } from "@/lib/catalog";
import { resolveImage,storageObjectPath } from "@/lib/images";
import { productLink,hasEvidence,formatCheckedOn,safeSourceUrl } from "@/lib/catalog-types";
import { ArticleCard } from "@/components/article-card";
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
 const link=productLink(p);const verified=hasEvidence(p);
 const buy=<Button variant="accent" className="min-h-12 w-full sm:w-auto" asChild><a href={link.url} target="_blank" rel={link.affiliate?"sponsored noopener noreferrer":"noopener noreferrer"}><Store size={19}/>{link.affiliate?"Xem sản phẩm trên Shopee":"Tìm trên Shopee"}<ExternalLink size={16}/></a></Button>;
 return <main id="main" className="mx-auto max-w-6xl px-4 py-7 sm:px-8 sm:py-10">
 <Link href="/#catalog" className="inline-flex items-center gap-2 text-sm font-semibold text-accent"><ArrowLeft size={16}/>Tất cả phụ kiện</Link>
 <div className="mt-6 grid gap-6 md:grid-cols-2 md:items-start lg:gap-12"><div><Image src={resolveImage(p.image)} alt={(storageObjectPath(p.image)?"Ảnh ":"Minh họa ")+p.name} width={480} height={360} unoptimized priority className="w-full rounded-3xl border border-line"/><p className="mt-2 text-xs text-subtle">{storageObjectPath(p.image)?"Ảnh do biên tập viên cung cấp; đối chiếu đúng phiên bản tại shop.":"Hình minh họa chủng loại, không phải ảnh đúng model."}</p></div><div className="rounded-3xl border border-line bg-white p-5 sm:p-8"><p className="text-sm font-semibold text-accent">{p.category} · {p.tag}</p><h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">{p.name}</h1><p className="mt-4 text-base leading-relaxed text-subtle">{p.description}</p><div className="my-5 rounded-2xl bg-muted p-4"><p className="text-xs font-semibold text-subtle">{verified?"Giá tham khảo":"Ngân sách tham khảo"}</p><p className="mt-1 text-2xl font-extrabold">{p.budget}</p><p className="mt-1 text-xs text-subtle">Không phải giá trực tiếp; kiểm tra lại khi mua.</p></div><div className="flex flex-wrap gap-2">{buy}<SaveProduct id={p.id} name={p.name}/></div><p className="mt-3 text-xs leading-relaxed text-subtle">{link.affiliate?"Đây là liên kết tiếp thị. Pickora có thể nhận hoa hồng từ đơn hàng đủ điều kiện.":"Liên kết tìm kiếm thông thường, chưa có mã affiliate."}</p></div></div>
 {verified&&p.evidence&&<section className="mt-7 rounded-2xl border border-line bg-white p-5 sm:p-6"><h2 className="text-xl font-bold">Nguồn thông tin</h2>{!!p.specs?.length&&<div className="mt-4"><h3 className="text-base font-bold">Thông số theo hãng</h3><dl className="mt-3 grid gap-2 sm:grid-cols-2">{p.specs.map(s=><div key={s.label} className="rounded-xl bg-muted p-3"><dt className="text-xs font-semibold text-subtle">{s.label}</dt><dd className="mt-1 text-sm font-semibold">{s.value}</dd></div>)}</dl></div>}<p className="mt-2 text-sm text-subtle">Đã đối chiếu thông tin công bố ngày {formatCheckedOn(p.evidence.checkedOn)}. Đây không phải kết quả thử nghiệm thực tế, không xác nhận giá hoặc tồn kho hiện tại.</p><a className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-accent underline" href={safeSourceUrl(p.evidence.sourceUrl)!} rel="noopener noreferrer" target="_blank">{p.evidence.sourceLabel}<ExternalLink size={16}/></a></section>}
 <section className="mt-7 rounded-3xl border border-line bg-white p-5 sm:p-8"><h2 className="text-2xl font-bold">Trước khi mua</h2><p className="mt-2 text-subtle"><b className="text-ink">Phù hợp với:</b> {p.for}</p><ul className="mt-5 grid gap-3">{p.checks.map(c=><li key={c} className="flex items-start gap-3 rounded-xl bg-muted p-4 leading-relaxed"><CheckCircle2 className="mt-1 shrink-0 text-accent" size={19}/>{c}</li>)}</ul><div className="my-5 flex gap-3 rounded-xl bg-warm p-4 text-sm text-amber-950"><Info className="shrink-0" size={20}/><div><b>Cần cân nhắc</b><p className="mt-1 leading-relaxed">{p.trade}</p></div></div>{buy}</section>
 {articles.some(a=>a.products.includes(p.id))&&<section className="mt-10"><h2 className="text-2xl font-bold">Đọc thêm trước khi quyết định</h2><div className="mt-4 grid gap-4 md:grid-cols-2">{articles.filter(a=>a.products.includes(p.id)).map(a=><ArticleCard key={a.id} article={a}/>)}</div></section>}
 </main>
}
