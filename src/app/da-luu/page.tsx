import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getCatalog } from "@/lib/catalog";
import { SavedList } from "@/components/saved-list";
export const metadata:Metadata={title:"Sản phẩm đã lưu",robots:{index:false,follow:false}};
export const revalidate=300;
export default async function SavedPage(){
 const {products}=await getCatalog();
 return <main id="main" className="mx-auto min-h-[60vh] max-w-7xl px-4 py-8 sm:px-8 sm:py-12"><Link href="/#catalog" className="inline-flex items-center gap-2 text-sm font-semibold text-accent"><ArrowLeft size={16}/>Khám phá phụ kiện</Link>
 <h1 className="mt-5 text-3xl font-extrabold sm:text-4xl">Danh sách đã lưu.</h1><SavedList products={products}/></main>
}
