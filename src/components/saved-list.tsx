"use client";
import Link from "next/link";
import { Bookmark, AlertCircle, Scale } from "lucide-react";
import { useSavedProducts,useComparison } from "@/lib/use-stored-ids";
import { toggleSelection,type Product } from "@/lib/catalog-types";
import { comparisonPath } from "@/lib/comparison-link";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
export function SavedList({products}:{products:Product[]}){
 const [ids,setIds]=useSavedProducts();
 const [storedChosen,setChosen]=useComparison();
 const chosen=storedChosen.filter(id=>products.some(p=>p.id===id));
 const saved=ids.map(id=>products.find(p=>p.id===id)).filter((p):p is Product=>!!p);
 const missing=ids.filter(id=>!products.some(p=>p.id===id));
 return <><p className="mt-2 text-sm text-subtle">{saved.length} lựa chọn · Lưu trên thiết bị này, không cần tài khoản.</p>
 {missing.length>0&&<div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl bg-warm p-4 text-sm text-amber-950"><AlertCircle size={19}/><span className="flex-1">{missing.length} mục đã lưu không còn hiển thị.</span><Button variant="outline" size="sm" onClick={()=>setIds(v=>v.filter(id=>!missing.includes(id)))}>Bỏ mục không còn</Button></div>}
 {chosen.length>0&&<div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-white p-3"><Scale size={20} className="text-accent"/><span className="flex-1 text-sm font-semibold">{chosen.length}/3 đã chọn</span><Button variant="ghost" size="sm" onClick={()=>setChosen(()=>[])}>Bỏ chọn</Button>{chosen.length>=2&&<Button variant="accent" asChild><Link href={comparisonPath(chosen)}>So sánh</Link></Button>}</div>}
 {saved.length?<div className="mt-6 grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 lg:grid-cols-4">{saved.map(p=><ProductCard key={p.id} product={p} selected={chosen.includes(p.id)} disabled={chosen.length===3} onToggle={()=>setChosen(v=>toggleSelection(v.filter(id=>products.some(p=>p.id===id)),p.id))}/>)}</div>:
 <div className="mt-6 rounded-3xl border border-line bg-white p-8 text-center sm:p-12"><Bookmark className="mx-auto text-accent" size={40}/><h2 className="mt-4 text-xl font-bold">Lưu lựa chọn bạn muốn cân nhắc</h2><p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-subtle">Nhấn biểu tượng đánh dấu trên phụ kiện hoặc trang chi tiết để quay lại sau.</p><Button className="mt-5" variant="accent" asChild><Link href="/#catalog">Khám phá phụ kiện</Link></Button></div>}
 </>;
}
