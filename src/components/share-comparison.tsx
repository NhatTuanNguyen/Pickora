"use client";
import { useState,type MouseEvent } from "react";
import { Copy,Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { comparisonPath } from "@/lib/comparison-link";

export function ShareComparison({ids}:{ids:string[]}){
 const [status,setStatus]=useState<"idle"|"copied"|"manual">("idle");
 const [url,setUrl]=useState("");
 function getUrl(){return new URL(comparisonPath(ids),window.location.origin).href}
 async function copy(){
  const link=getUrl();setUrl(link);
  try{await navigator.clipboard.writeText(link);setStatus("copied")}catch{setStatus("manual")}
 }
 async function share(){
  const link=getUrl();setUrl(link);
  if(!navigator.share){await copy();return}
  try{await navigator.share({title:"So sánh phụ kiện trên Pickora",url:link})}catch(error){
   if(!(error instanceof DOMException&&error.name==="AbortError"))await copy();
  }
 }
 return <div className="space-y-2">
  <div className="flex flex-wrap gap-2"><Button type="button" variant="accent" onClick={copy}><Copy size={17}/>Sao chép liên kết</Button><Button type="button" variant="outline" onClick={share}><Share2 size={17}/>Chia sẻ</Button></div>
  {status==="copied"&&<p role="status" className="text-sm font-medium text-green-800">Đã sao chép liên kết.</p>}
  {status==="manual"&&<label className="grid gap-1 text-sm text-subtle">Trình duyệt không cho phép sao chép tự động. Chọn và sao chép liên kết:<Input readOnly value={url} onClick={(e:MouseEvent<HTMLInputElement>)=>e.currentTarget.select()} /></label>}
 </div>;
}
