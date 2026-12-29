"use client";
import Link from "next/link";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSavedProducts } from "@/lib/use-stored-ids";
import { toggleSelection } from "@/lib/catalog-types";
export function SaveProduct({id,name,compact=false}:{id:string;name:string;compact?:boolean}){
 const [ids,set]=useSavedProducts();const active=ids.includes(id);
 return <Button type="button" variant="outline" size={compact?"icon":"default"} aria-pressed={active} aria-label={(active?"Bỏ lưu ":"Lưu ")+name} title={active?"Bỏ lưu":ids.length>=30?"Đã lưu tối đa 30 sản phẩm":"Lưu để xem sau"} disabled={!active&&ids.length>=30} className={compact?"bg-white/95 shadow-sm":undefined} onClick={()=>set(v=>toggleSelection(v,id,30))}>
 {active?<BookmarkCheck size={19} className="text-accent"/>:<Bookmark size={19}/>}
 {!compact&&(active?"Đã lưu":"Lưu để xem sau")}
 </Button>
}
export function SavedHeaderLink(){
 const [ids]=useSavedProducts();
 return <Link href="/da-luu" aria-label={`Đã lưu (${ids.length})`} className="relative inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-line bg-white px-2.5 text-xs font-semibold hover:bg-muted sm:px-3.5 sm:text-sm">
 <Bookmark size={17} className="text-accent"/><span className="hidden lg:inline">Đã lưu</span>{ids.length>0&&<span className="min-w-5 rounded-full bg-blue-100 px-1 text-center text-xs font-bold text-accent">{ids.length}</span>}
 </Link>
}
