import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle,ArrowLeft,Scale } from "lucide-react";
import { getComparisonProducts } from "@/lib/catalog";
import { parseComparisonIds } from "@/lib/comparison-link";
import { ComparisonTable } from "@/components/comparison-table";
import { ShareComparison } from "@/components/share-comparison";
import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/catalog-types";

export const metadata:Metadata={title:"So sánh phụ kiện",description:"Đối chiếu thông số, tiêu chí và những điểm cần cân nhắc.",robots:{index:false,follow:false}};

export default async function ComparePage({searchParams}:{searchParams:Promise<{ids?:string|string[]}>}){
 const {ids}=await searchParams;
 const chosen=parseComparisonIds(ids);
 const products=await getComparisonProducts(chosen);
 const picks=chosen.map(id=>products.find(p=>p.id===id)).filter((p):p is Product=>!!p);
 const missing=chosen.length-picks.length;
 return <main id="main" className="mx-auto min-h-[65vh] max-w-7xl px-4 py-6 sm:px-8 sm:py-10">
  <Link href="/#catalog" className="inline-flex items-center gap-2 text-sm font-semibold text-accent"><ArrowLeft size={16}/>Khám phá phụ kiện</Link>
  <div className="mt-5 rounded-3xl border border-line bg-white p-4 sm:p-8">
   <p className="text-xs font-bold uppercase tracking-widest text-accent">Quyết định có căn cứ</p>
   <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">So sánh phụ kiện.</h1>
   <p className="mt-2 text-sm leading-relaxed text-subtle">Bảng dùng thông tin hiện có trên Pickora, không phải giá trực tiếp. Mở liên kết trên thiết bị khác không thay đổi danh sách riêng của bạn.</p>
   {missing>0&&<div role="status" className="mt-4 flex items-start gap-2 rounded-xl bg-warm p-3 text-sm text-amber-950"><AlertCircle size={18} className="shrink-0"/>{missing} lựa chọn không còn hiển thị.</div>}
   {picks.length>=2?<>
    <div className="mt-5"><ShareComparison ids={picks.map(p=>p.id)}/></div>
    <ComparisonTable picks={picks}/>
   </>:<div className="mt-6 rounded-2xl bg-muted px-4 py-10 text-center"><Scale className="mx-auto text-accent" size={36}/><h2 className="mt-4 text-xl font-bold">Cần ít nhất hai phụ kiện để so sánh</h2><p className="mt-2 text-sm text-subtle">Liên kết có thể chưa đủ mục hoặc sản phẩm đã bị ẩn. Chọn lại từ danh mục.</p><Button variant="accent" className="mt-4" asChild><Link href="/#catalog">Chọn phụ kiện</Link></Button></div>}
  </div>
 </main>;
}
