"use client";
import { useMemo,useState } from "react";
import { Search,X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { normalizeVietnamese } from "@/lib/catalog-types";

export type RelatedProduct={id:string;name:string;category:string;published:boolean};
export function RelatedProductPicker({products,initial}:{products:RelatedProduct[];initial:string[]}){
 const [raw,setRaw]=useState(initial.join(", "));
 const [query,setQuery]=useState("");
 const selected=useMemo(()=>[...new Set(raw.split(",").map(v=>v.trim()).filter(Boolean))],[raw]);
 const byId=useMemo(()=>new Map(products.map(p=>[p.id,p])),[products]);
 const result=useMemo(()=>{
  const words=normalizeVietnamese(query).split(/\s+/).filter(Boolean);
  return products.filter(p=>words.every(q=>normalizeVietnamese([p.name,p.category,p.id].join(" ")).includes(q)));
 },[products,query]);
 function toggle(id:string){
  setRaw(old=>{
   const current=[...new Set(old.split(",").map(v=>v.trim()).filter(Boolean))];
   return (current.includes(id)?current.filter(v=>v!==id):current.length<30?[...current,id]:current).join(", ");
  });
 }
 return <div data-editor-field="products" className="min-w-0 space-y-3 rounded-2xl border border-line bg-muted p-3 sm:p-4">
  <div><h2 className="text-lg font-bold">Sản phẩm liên quan</h2><p className="mt-1 text-xs text-subtle">Chọn tối đa 30 mục, không cần nhớ slug. Bản nháp chỉ hiển thị trong quản trị đến khi được xuất bản.</p></div>
  <div className="flex flex-wrap gap-2">
   {selected.map(id=>{
    const p=byId.get(id);
    return <span key={id} className="inline-flex max-w-full items-center gap-1 rounded-xl border border-line bg-white px-2 py-1 text-xs font-medium"><span className="min-w-0 break-all">{p?.name??id}{!p?" (không tìm thấy)":!p.published?" (bản nháp)":""}</span><button type="button" className="grid size-8 shrink-0 place-items-center rounded-lg hover:bg-muted" aria-label={"Bỏ "+(p?.name??id)} onClick={()=>toggle(id)}><X size={15}/></button></span>;
   })}
   {!selected.length&&<p className="text-xs text-subtle">Chưa chọn sản phẩm.</p>}
  </div>
  <div className="relative"><Search size={17} className="pointer-events-none absolute left-3 top-3.5 text-subtle"/><Input type="search" aria-label="Tìm sản phẩm liên quan" placeholder="Tìm sản phẩm, danh mục…" className="pl-9 font-normal" value={query} onChange={e=>setQuery(e.target.value)}/></div>
  <div role="group" aria-label="Chọn sản phẩm liên quan" className="max-h-64 overflow-y-auto rounded-xl border border-line bg-white">
   {result.map(p=><label key={p.id} className="flex min-h-12 cursor-pointer items-center gap-3 border-b border-line px-3 py-2.5 last:border-b-0 hover:bg-muted"><input type="checkbox" aria-label={"Chọn "+p.name} checked={selected.includes(p.id)} disabled={!selected.includes(p.id)&&selected.length>=30} onChange={()=>toggle(p.id)}/><span className="min-w-0 flex-1"><span className="block break-words text-sm font-semibold">{p.name}</span><span className="block text-xs text-subtle">{p.category}{!p.published?" · Bản nháp":""}</span></span></label>)}
   {!result.length&&<p className="p-4 text-sm text-subtle">Không tìm thấy sản phẩm.</p>}
  </div>
  <p className="text-xs text-subtle" role="status">{selected.length}/30 đã chọn · {result.length} kết quả</p>
  <details><summary className="cursor-pointer text-xs font-semibold text-accent">Chỉnh slug thủ công (nâng cao)</summary><label className="mt-2 grid gap-1.5 text-xs font-semibold">Slug của các sản phẩm liên quan (phân cách bằng dấu phẩy)<Input name="products" className="font-normal" value={raw} onChange={e=>setRaw(e.target.value)}/></label></details>
 </div>;
}
