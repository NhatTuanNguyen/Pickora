import {BookOpen} from "lucide-react";
import {ProductCard} from "@/components/product-card";
import type {Article,Product} from "@/lib/catalog-types";

export function ArticleDetailContent({article:a,products,preview=false}:{article:Article;products:Product[];preview?:boolean}){
 const lookup=new Map(products.map(p=>[p.id,p]));
 const related=[...new Set(a.products)].flatMap(id=>{const product=lookup.get(id);return product?[product]:[]});
 return <>
 <article className="editorial mx-auto mt-6 max-w-3xl rounded-3xl border border-line bg-white p-5 sm:p-10"><div className="flex gap-2 text-sm font-semibold text-accent"><BookOpen size={18}/>{a.category} · {a.time} đọc</div><h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-5xl">{a.title}</h1><p className="mt-5 !text-lg">{a.intro}</p><div className="rounded-xl bg-blue-50 p-4 text-sm text-ink">Hướng dẫn chọn mua theo tiêu chí; không phải đánh giá đã dùng thực tế nếu chưa được ghi rõ.</div>{a.points.map(([title,body],i)=><section key={i}><h2>{title}</h2><p>{body}</p></section>)}</article>
 {related.length>0&&<section className="mt-10"><h2 className="text-2xl font-bold">Sản phẩm liên quan</h2><div className="mt-5 grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 lg:grid-cols-4">{related.map(p=><ProductCard key={p.id} product={p} interactive={!preview}/>)}</div></section>}
 </>;
}
