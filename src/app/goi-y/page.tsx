import type {Metadata} from "next";
import Link from "next/link";
import {ArrowLeft} from "lucide-react";
import {getCatalog} from "@/lib/catalog";
import {SetupPlanner} from "@/components/setup-planner";

export const revalidate=300;
export const metadata:Metadata={title:"Gợi ý chọn bộ phụ kiện",description:"Chọn từng phụ kiện theo nhu cầu làm việc tại nhà, di động hoặc họp online. Bỏ qua những món đã có, lưu lựa chọn không cần tài khoản.",alternates:{canonical:"/goi-y"}};
export default async function SetupPage(){
 const {products}=await getCatalog();
 return <main id="main" className="mx-auto min-h-[60vh] max-w-5xl px-4 py-4 sm:px-8 sm:py-10">
  <Link href="/#catalog" className="inline-flex items-center gap-2 text-sm font-semibold text-accent"><ArrowLeft size={16}/>Danh mục phụ kiện</Link>
  <header className="mb-4 mt-4 sm:mb-5 sm:mt-5"><p className="text-xs font-bold uppercase tracking-widest text-accent">Chọn đúng nhu cầu</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Gợi ý bộ phụ kiện.</h1><p className="mt-2 max-w-2xl text-sm leading-relaxed text-subtle sm:text-base">Chọn nhu cầu, bỏ qua món đã có và lưu những thứ thật sự cần.</p></header>
  <SetupPlanner products={products}/>
 </main>;
}
