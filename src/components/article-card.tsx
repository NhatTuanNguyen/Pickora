import Link from "next/link";
import { ArrowUpRight, BookOpen } from "lucide-react";
import type { Article } from "@/lib/catalog-types";
export function ArticleCard({article:a,index=0}:{article:Article;index?:number}){
 return <Link href={"/bai-viet/"+a.id} className="group flex h-full flex-col gap-3 rounded-2xl border border-line bg-white p-5 transition-all hover:border-accent/50 hover:shadow-md sm:p-6">
  <div className="flex items-center justify-between"><span className={`grid h-12 w-12 place-items-center rounded-2xl ${index%2?"bg-warm text-ink":"bg-blue-50 text-accent"}`}><BookOpen size={22}/></span><span className="text-xs font-medium text-subtle">{a.category} · {a.time} đọc</span></div>
  <h3 className="text-lg font-extrabold leading-snug sm:text-xl">{a.title}</h3><p className="flex-1 text-sm leading-relaxed text-subtle">{a.intro}</p><span className="mt-1 flex items-center gap-2 font-bold text-accent text-sm">Đọc hướng dẫn <ArrowUpRight size={16}/></span>
 </Link>
}
