import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert, Database, Download, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { adminState } from "@/lib/supabase/server";
import { productLink, hasEvidence, type Product,type Article } from "@/lib/catalog-types";
import { signOut } from "./actions";
import { CatalogWorkspace, type ContentRow } from "@/components/admin/catalog-workspace";
import { storageObjectPath } from "@/lib/images";
export const metadata:Metadata={title:"Quản trị",robots:{index:false,follow:false}};
export const dynamic="force-dynamic";
export default async function Admin({searchParams}:{searchParams:Promise<{error?:string;success?:string;tab?:string}>}){
 const state=await adminState();
 if(state.kind==="login")redirect("/admin/login");
 if(state.kind==="setup")return <main id="main" className="mx-auto max-w-2xl px-4 py-14"><div className="rounded-3xl border border-line bg-white p-6 sm:p-8"><Database className="text-accent" size={36}/><h1 className="mt-3 text-3xl font-bold">Chưa kết nối Supabase.</h1><p className="mt-3 leading-relaxed text-subtle">Website đang chạy dữ liệu mẫu. Để sử dụng trang quản trị, tạo Supabase project riêng cho Pickora, áp dụng migration, cấu hình biến môi trường và cấp quyền admin cho tài khoản của bạn theo README.</p><Button variant="outline" className="mt-5" asChild><Link href="/">Về trang chủ</Link></Button></div></main>;
 if(state.kind==="denied")return <main id="main" className="mx-auto max-w-xl px-4 py-14"><div className="rounded-3xl border border-line bg-white p-6"><ShieldAlert size={36} className="text-accent"/><h1 className="mt-3 text-3xl font-bold">Bạn không có quyền quản trị.</h1><p className="mt-2 text-subtle">Liên hệ chủ sở hữu để được cấp quyền. Dữ liệu quản trị không được tải.</p><form action={signOut} className="mt-4"><Button variant="outline">Đăng xuất</Button></form></div></main>;
 const [prod,art]=await Promise.all([state.client.from("products").select("id,payload,published,updated_at").order("sort_order"),state.client.from("articles").select("id,payload,published,updated_at").order("sort_order")]);
 if(prod.error||art.error)throw new Error("Không tải được dữ liệu quản trị");
 const products:ContentRow[]=prod.data.map(r=>{
  const p=r.payload as Product;
  return {id:r.id,name:p.name,category:p.category,published:r.published,updatedAt:r.updated_at,verified:hasEvidence(p),affiliate:productLink(p).affiliate,photo:!!storageObjectPath(p.image)};
 });
 const articles:ContentRow[]=art.data.map(r=>{
  const a=r.payload as Article;
  return {id:r.id,name:a.title,category:a.category,published:r.published,updatedAt:r.updated_at};
 });
 const {error,success,tab}=await searchParams;
 return <main id="main" className="mx-auto max-w-7xl px-4 py-5 sm:px-8 sm:py-7">
 <header className="flex items-center justify-between gap-3"><div className="min-w-0"><p className="text-xs font-bold uppercase tracking-widest text-accent">Pickora Admin</p><h1 className="mt-1 text-2xl font-bold sm:text-4xl">Quản lý nội dung</h1><p className="mt-1 truncate text-sm text-subtle">{state.user.email}</p><a href="/admin/xuat-du-lieu" download className="mt-2 inline-flex min-h-8 items-center gap-1.5 text-xs font-semibold text-accent underline underline-offset-2"><Download size={14}/>Tải dữ liệu JSON</a></div><form action={signOut} className="shrink-0"><Button variant="outline" className="px-3 sm:px-4" aria-label="Đăng xuất"><LogOut size={17}/><span className="hidden sm:inline">Đăng xuất</span></Button></form></header>
 {error&&<p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}{success&&<p role="status" className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-green-800">Đã lưu thay đổi.</p>}
 <CatalogWorkspace products={products} articles={articles} initialTab={tab==="articles"||success==="article"?"articles":"products"}/>
 </main>
}
