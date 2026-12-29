import type {Metadata} from "next";
import Link from "next/link";
import {notFound,redirect} from "next/navigation";
import {ArrowLeft,Eye} from "lucide-react";
import {adminState} from "@/lib/supabase/server";
import {articleSchema,productSchema,slugSchema} from "@/lib/validation";
import {getCatalog} from "@/lib/catalog";
import {ProductDetailContent} from "@/components/product-detail-content";
import {ArticleDetailContent} from "@/components/article-detail-content";
import {Button} from "@/components/ui/button";

export const metadata:Metadata={title:"Xem trước nội dung",robots:{index:false,follow:false}};
export const dynamic="force-dynamic";

export default async function PreviewPage({params}:{params:Promise<{kind:string;slug:string}>}){
 const state=await adminState();
 if(state.kind!=="allowed")redirect("/admin");
 const {kind,slug}=await params;
 if((kind!=="products"&&kind!=="articles")||!slugSchema.safeParse(slug).success)notFound();
 const {data,error}=await state.client.from(kind).select("payload,published").eq("id",slug).maybeSingle();
 if(error)throw new Error("Không thể tải nội dung xem trước.");
 if(!data)notFound();
 const editPath=(kind==="products"?"/admin/san-pham/":"/admin/bai-viet/")+slug;
 const product=kind==="products"?productSchema.safeParse(data.payload):null;
 const article=kind==="articles"?articleSchema.safeParse(data.payload):null;
 const valid=Boolean(product?.success||article?.success);
 const catalog=valid?await getCatalog():null;
 return <main id="main" className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
  <div className="flex flex-wrap items-center justify-between gap-3"><Link href={"/admin?tab="+kind} className="inline-flex items-center gap-2 text-sm font-semibold text-accent"><ArrowLeft size={16}/>Quản lý nội dung</Link><Button variant="outline" asChild><Link href={editPath}>Chỉnh sửa bản đã lưu</Link></Button></div>
  <div className="mt-4 flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-blue-950"><Eye size={21} className="mt-0.5 shrink-0"/><div><p className="font-bold">Xem trước · {data.published?"Đang xuất bản":"Bản nháp chưa xuất bản"}</p><p className="mt-1 text-sm leading-relaxed">Chỉ quản trị viên có quyền xem. Đây là bản đã lưu; chế độ này không xuất bản và không kích hoạt liên kết mua hàng.</p></div></div>
  {!valid&&<div role="alert" className="mt-5 rounded-2xl bg-warm p-5 text-sm text-amber-950">Nội dung đang thiếu hoặc sai định dạng. Hãy chỉnh sửa và lưu trước khi xem lại.</div>}
  {product?.success&&catalog&&<ProductDetailContent product={product.data} articles={catalog.articles} preview/>}
  {article?.success&&catalog&&<ArticleDetailContent article={article.data} products={catalog.products} preview/>}
 </main>;
}
