import Link from "next/link";
import { Keyboard,Headphones,PlugZap,Monitor } from "lucide-react";
import { CATEGORY_INFO } from "@/lib/categories";
import type { Product } from "@/lib/catalog-types";
const icons=[Keyboard,Monitor,PlugZap,Headphones];
export function CategoryDirectory({products}:{products:Product[]}){
 return <section id="categories" aria-labelledby="categories-title" className="mt-6 sm:mt-8">
 <div className="mb-3 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-[.15em] text-accent">Bắt đầu với nhu cầu của bạn</p><h2 id="categories-title" className="mt-1 text-2xl font-extrabold">Danh mục nổi bật</h2></div></div>
 <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">{CATEGORY_INFO.map((c,i)=>{const Icon=icons[i];const count=products.filter(p=>p.category===c.name).length;return <Link key={c.slug} href={"/danh-muc/"+c.slug} className="group flex min-h-24 min-w-0 items-start gap-2.5 rounded-2xl border border-line bg-white p-3 transition-colors hover:border-accent/50 sm:gap-3 sm:p-4"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-accent transition-colors group-hover:bg-blue-100 sm:h-11 sm:w-11"><Icon size={19}/></span><span className="min-w-0"><span className="block text-[13px] font-extrabold leading-snug sm:text-base">{c.name}</span><span className="mt-1 block text-xs text-subtle">{count} lựa chọn</span><span className="mt-1 hidden text-xs leading-relaxed text-subtle md:block">{c.subtitle}</span></span></Link>})}</div>
 </section>
}
