import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookmarkCheck, Search, ShieldCheck } from "lucide-react";
import { SavedHeaderLink } from "@/components/save-product";
import { BRAND,indexing,siteUrl } from "@/lib/config";
import "./globals.css";
export const metadata:Metadata={metadataBase:new URL(siteUrl),title:{default:"Pickora | Chọn đúng, mua thông minh",template:"%s | Pickora"},description:"Khám phá phụ kiện công nghệ, so sánh lựa chọn và tư vấn mua sắm có căn cứ.",robots:{index:indexing,follow:indexing},openGraph:{siteName:BRAND,locale:"vi_VN",type:"website"},icons:{icon:"/icon.svg"}};
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="vi"><body>
 <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Đến nội dung chính</a>
 <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur">
 <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-5 px-4 py-3 sm:px-8 md:flex-nowrap md:py-4">
  <Link href="/" aria-label="Pickora trang chủ" className="flex shrink-0 items-center gap-2.5 font-bold tracking-[-.06em] text-2xl"><span className="grid h-10 w-10 place-items-center rounded-[13px] bg-ink text-white"><BookmarkCheck size={23} strokeWidth={2.5}/></span>pickora<span className="-ml-2.5 text-accent">.</span></Link>
  <nav aria-label="Điều hướng" className="order-3 flex w-full items-center gap-5 overflow-x-auto border-t border-line pt-2.5 text-[13px] font-semibold text-subtle md:order-0 md:w-auto md:border-t-0 md:pt-0 sm:gap-7"><Link href="/#catalog" className="whitespace-nowrap hover:text-accent">Khám phá</Link><Link href="/#guides" className="whitespace-nowrap hover:text-accent">Cẩm nang</Link><Link href="/minh-bach" className="whitespace-nowrap hover:text-accent">Minh bạch</Link></nav>
  <div className="flex items-center gap-2"><SavedHeaderLink/><Link href="/#catalog" className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-muted px-3 text-xs font-semibold text-ink hover:bg-line sm:text-sm"><Search size={17}/> <span className="hidden min-[360px]:inline">Tìm sản phẩm</span></Link></div>
 </div></header>
 {children}
 <footer className="border-t border-line bg-white"><div className="mx-auto grid max-w-7xl gap-6 px-4 py-9 sm:px-8 md:grid-cols-[1fr_auto]"><div><p className="text-xl font-bold tracking-tight">pickora<span className="text-accent">.</span></p><p className="mt-2 max-w-md text-sm leading-relaxed text-subtle">Giúp bạn chọn sản phẩm phù hợp bằng tiêu chí rõ ràng, không quảng cáo quá mức.</p></div><div className="flex flex-wrap items-center gap-5 text-sm font-semibold"><Link href="/minh-bach" className="flex gap-2 text-subtle hover:text-ink"><ShieldCheck size={17}/>Minh bạch affiliate</Link><Link href="/admin" className="flex gap-1 text-subtle hover:text-ink">Quản trị<ArrowUpRight size={15}/></Link></div></div><div className="border-t border-line px-4 py-4 text-center text-xs text-subtle">© Pickora · Website tư vấn và tiếp thị liên kết</div></footer>
 </body></html>
}
