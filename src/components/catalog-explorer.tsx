"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, Search, SlidersHorizontal, X, Scale, PackageOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CATEGORIES, filterProducts, toggleSelection,hasEvidence,comparisonSpecRows,formatCheckedOn, type Category, type Product } from "@/lib/catalog-types";
import { useComparison } from "@/lib/use-stored-ids";
import { ProductCard } from "./product-card";
export function CatalogExplorer({products,initialCategory="Tất cả",lockCategory=false}:{products:Product[];initialCategory?:Category|"Tất cả";lockCategory?:boolean}){
 const [query,setQuery]=useState("");
 const [category,setCategory]=useState<Category|"Tất cả">(initialCategory);
 const [storedChosen,setStoredChosen]=useComparison();
 const chosen=storedChosen.filter(id=>products.some(p=>p.id===id));
 const setChosen=(update:(previous:string[])=>string[])=>setStoredChosen(previous=>update(previous.filter(id=>products.some(p=>p.id===id))));
 const [verifiedOnly,setVerifiedOnly]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null);
 const result=useMemo(()=>filterProducts(products,query,category).filter(p=>!verifiedOnly||hasEvidence(p)),[products,query,category,verifiedOnly]);
 const picks=chosen.map(id=>products.find(p=>p.id===id)).filter((p):p is Product=>Boolean(p));
 const specRows=comparisonSpecRows(picks);
 return <section id="catalog" aria-labelledby="catalog-title" className="py-8 sm:py-12">
 <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
  <div><p className="mb-1 text-xs font-bold uppercase tracking-[.16em] text-accent">Khám phá theo nhu cầu</p><h2 id="catalog-title" className="text-3xl font-extrabold sm:text-4xl">Chọn món đồ phù hợp</h2><p className="mt-2 text-sm text-subtle sm:text-base">Tiêu chí rõ ràng, không chỉ chạy theo mức giá.</p></div>
  <div className="relative w-full sm:w-[290px]"><Search className="absolute left-3.5 top-3.5 text-subtle" size={18}/><Input type="search" aria-label="Tìm phụ kiện" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Tìm bàn phím, hub..." className="pl-10" /></div>
 </div>
 <div className="rounded-2xl border border-line bg-white p-3 sm:p-4">
 {!lockCategory&&<div className="flex items-center gap-2 overflow-x-auto pb-1" role="group" aria-label="Danh mục sản phẩm">
  <SlidersHorizontal size={18} className="mx-1 shrink-0 text-subtle"/>
  {(["Tất cả",...CATEGORIES] as const).map(c=><button key={c} type="button" aria-pressed={category===c} onClick={()=>setCategory(c)} className={"min-h-10 shrink-0 rounded-lg px-3 text-xs font-semibold transition-colors sm:px-4 sm:text-sm "+(category===c?"bg-ink text-white":"bg-muted text-subtle hover:text-ink")}>{c}</button>)}
 </div>}
 <label className="mt-3 flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={verifiedOnly} onChange={e=>setVerifiedOnly(e.target.checked)}/>Chỉ mẫu có nguồn thông tin</label>
 <div className="mt-3 flex justify-between gap-4 border-t border-line pt-3 text-xs text-subtle"><span aria-live="polite">{result.length} kết quả</span><span className="text-right">Giá là ngân sách dự kiến, cần kiểm tra tại shop.</span></div></div>
 {result.length?<div className="mt-4 grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 lg:grid-cols-4 lg:gap-5">{result.map(p=><ProductCard key={p.id} product={p} selected={chosen.includes(p.id)} disabled={chosen.length===3} onToggle={()=>setChosen(v=>toggleSelection(v,p.id))}/>)}</div>:
  <div className="my-4 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line bg-white p-10 text-center"><PackageOpen size={36} className="text-subtle"/><h3 className="text-lg font-bold">Không tìm thấy phụ kiện</h3><p className="text-sm text-subtle">Thử từ khóa ngắn hơn hoặc đổi danh mục.</p><Button variant="outline" onClick={()=>{setQuery("");setCategory(initialCategory);setVerifiedOnly(false)}}>Xóa bộ lọc</Button></div>}
 {picks.length>0&&<aside className="fixed bottom-[max(12px,env(safe-area-inset-bottom))] left-1/2 z-30 flex w-[calc(100%-24px)] max-w-xl -translate-x-1/2 items-center gap-2 rounded-2xl border border-line bg-white p-3 shadow-2xl sm:gap-3 sm:p-4">
  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-muted text-accent"><Scale size={20}/></span><div className="flex-1"><p className="text-sm font-bold">{picks.length}/3 đã chọn</p><p className="text-xs text-subtle">So sánh tiêu chí</p></div><Button variant="ghost" size="sm" onClick={()=>setChosen(()=>[])}>Bỏ chọn</Button><Button variant="accent" disabled={picks.length<2} onClick={()=>dialog.current?.showModal()}>So sánh</Button></aside>}
 <dialog ref={dialog} aria-labelledby="compare-title" onClick={e=>{if(e.target===dialog.current)dialog.current?.close()}} className="m-auto max-h-[90dvh] w-[calc(100%-24px)] max-w-5xl overflow-auto rounded-2xl border border-line bg-white p-4 shadow-2xl backdrop:bg-ink/60 sm:p-6">
   <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-accent">Lựa chọn của bạn</p><h2 id="compare-title" className="mt-1 text-2xl font-bold sm:text-3xl">So sánh phụ kiện</h2></div><Button variant="outline" size="icon" aria-label="Đóng" onClick={()=>dialog.current?.close()}><X size={20}/></Button></div>
   {new Set(picks.map(p=>p.category)).size>1&&<p className="mt-3 rounded-lg bg-warm px-3 py-2 text-xs text-amber-950">Bạn đang so sánh các danh mục khác nhau. Hãy xem nhu cầu và lưu ý tương thích thay vì kết luận trực tiếp từ các thông số.</p>}
   <div className="mt-5 overflow-x-auto"><table className="min-w-[540px] w-full border-collapse text-left text-sm"><thead><tr className="bg-muted">{["Tiêu chí",...picks.map(p=>p.name)].map((s,i)=><th scope="col" key={i} className={"p-3 align-top font-bold "+(i===0?"sticky left-0 z-10 bg-muted":"")}>{s}</th>)}</tr></thead><tbody>
    <tr className="border-b border-line"><th scope="row" className="sticky left-0 z-10 bg-white p-3 align-top">Ngân sách</th>{picks.map(p=><td key={p.id} className="p-3 align-top">{p.budget}</td>)}</tr>
    <tr className="border-b border-line"><th scope="row" className="sticky left-0 z-10 bg-white p-3 align-top">Phù hợp</th>{picks.map(p=><td key={p.id} className="p-3 align-top text-subtle">{p.for}</td>)}</tr>
    {!!specRows.length&&<tr><th colSpan={picks.length+1} className="bg-blue-50 px-3 py-2.5 text-xs font-bold uppercase tracking-wide text-accent">Thông số từ hãng</th></tr>}
    {specRows.map(row=><tr key={row.key} className="border-b border-line"><th scope="row" className="sticky left-0 z-10 bg-white p-3 align-top">{row.label}</th>{row.values.map((value,i)=><td key={picks[i].id} className="p-3 align-top">{value??<span className="text-xs text-subtle">Chưa xác nhận / không áp dụng</span>}</td>)}</tr>)}
    {!!specRows.length&&<tr className="border-b border-line"><th scope="row" className="sticky left-0 z-10 bg-white p-3 align-top">Ngày đối chiếu</th>{picks.map(p=><td key={p.id} className="p-3 align-top text-subtle">{hasEvidence(p)&&p.evidence?formatCheckedOn(p.evidence.checkedOn):"Chưa có nguồn"}</td>)}</tr>}
    <tr className="border-b border-line"><th scope="row" className="sticky left-0 z-10 bg-white p-3 align-top">Kiểm tra</th>{picks.map(p=><td key={p.id} className="p-3 align-top"><ul className="space-y-2">{p.checks.map(c=><li key={c} className="flex gap-2"><Check className="shrink-0 text-accent" size={15}/><span>{c}</span></li>)}</ul></td>)}</tr>
    <tr className="border-b border-line"><th scope="row" className="sticky left-0 z-10 bg-white p-3 align-top">Cân nhắc</th>{picks.map(p=><td key={p.id} className="p-3 align-top text-subtle">{p.trade}</td>)}</tr>
    <tr><th scope="row" className="sticky left-0 z-10 bg-white p-3">Chi tiết</th>{picks.map(p=><td key={p.id} className="p-3"><Link onClick={()=>dialog.current?.close()} className="font-bold text-accent underline" href={"/san-pham/"+p.id}>Xem hướng dẫn</Link></td>)}</tr>
   </tbody></table></div><p className="mt-4 flex items-center gap-2 text-xs text-subtle"><ChevronDown size={15}/>Thông số có nguồn từ hãng; ô trống có thể chưa xác nhận hoặc khác loại sản phẩm. Chưa phải kiểm thử thực tế hay giá trực tiếp.</p>
 </dialog>
 </section>
}
