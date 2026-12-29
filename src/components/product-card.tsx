import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Check, Plus } from "lucide-react";
import { SaveProduct } from "@/components/save-product";
import { Button } from "@/components/ui/button";
import { resolveImage,storageObjectPath } from "@/lib/images";
import { hasEvidence, type Product } from "@/lib/catalog-types";
export function ProductCard({product:p,selected,onToggle,disabled,interactive=true}:{product:Product;selected?:boolean;onToggle?:()=>void;disabled?:boolean;interactive?:boolean}){
 return <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-lg hover:shadow-ink/5">
  <div className="relative"><Link href={"/san-pham/"+p.id} className="relative block overflow-hidden bg-muted"><Image src={resolveImage(p.image)} alt={(storageObjectPath(p.image)?"Ảnh ":"Minh họa ")+p.name} width={320} height={240} className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" unoptimized/><span className="absolute left-3 top-3 max-w-[calc(100%-65px)] truncate rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-ink shadow-sm sm:text-xs">{p.tag}</span>{!storageObjectPath(p.image)&&<span className="absolute bottom-2 left-2 rounded-md bg-white/90 px-2 py-1 text-[10px] font-medium text-ink">Minh họa</span>}</Link>{interactive&&<div className="absolute right-2 top-2 z-10 sm:right-3 sm:top-3"><SaveProduct id={p.id} name={p.name} compact/></div>}</div>
  <div className="flex flex-1 flex-col gap-2 p-3 sm:p-5"><p className="text-xs font-semibold text-accent">{p.category} · {hasEvidence(p)?"Có nguồn":"Hướng dẫn"}</p>
   <h3 className="text-[15px] font-extrabold leading-snug tracking-tight sm:text-lg"><Link className="hover:text-accent" href={"/san-pham/"+p.id}>{p.name}</Link></h3>
   <p className="line-clamp-3 text-[13px] leading-relaxed text-subtle sm:text-sm">{p.description}</p>
   <div className="mt-auto border-t border-line pt-3"><p className="text-[11px] text-subtle sm:text-xs">Ngân sách tham khảo</p><p className="mt-0.5 text-sm font-bold tracking-tight sm:text-base">{p.budget}</p></div>
   <div className="mt-1 flex items-center gap-2"><Button className="flex-1 px-2 text-xs sm:px-3 sm:text-sm" variant="outline" asChild><Link href={"/san-pham/"+p.id}>Xem chi tiết <ArrowUpRight className="hidden sm:block" size={15}/></Link></Button>
    {onToggle&&<Button variant={selected?"accent":"secondary"} size="icon" aria-label={"So sánh "+p.name} aria-pressed={Boolean(selected)} disabled={disabled&&!selected} onClick={onToggle} title={selected?"Bỏ so sánh":"Thêm vào so sánh"}>{selected?<Check size={18}/>:<Plus size={18}/>}</Button>}
   </div>
  </div>
 </article>
}
