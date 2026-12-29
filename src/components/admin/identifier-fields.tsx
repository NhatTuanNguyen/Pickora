"use client";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { slugFromTitle } from "@/lib/admin-editor";

export function IdentifierFields({titleField,titleLabel,placeholder}:{titleField:"name"|"title";titleLabel:string;placeholder:string}){
 const [title,setTitle]=useState("");
 const [slug,setSlug]=useState("");
 const [manual,setManual]=useState(false);
 function updateTitle(value:string){
  setTitle(value);
  if(!manual)setSlug(slugFromTitle(value));
 }
 return <div className="grid gap-4">
  <label className="grid gap-1.5 text-sm font-semibold">{titleLabel}<Input name={titleField} value={title} onChange={e=>updateTitle(e.target.value)} required className="font-normal"/></label>
  <div>
   <label className="grid gap-1.5 text-sm font-semibold">Slug (VD: {placeholder})<Input name="id" value={slug} onChange={e=>{setManual(true);setSlug(e.target.value)}} maxLength={90} placeholder={placeholder} required className="font-normal"/></label>
   <div className="mt-2 flex flex-wrap items-center gap-2"><p className="flex-1 text-xs text-subtle">Mã dùng trong URL, chỉ gồm chữ thường, số và dấu gạch ngang; không thay đổi sau khi tạo.</p>{manual&&<Button type="button" size="sm" variant="outline" onClick={()=>{setManual(false);setSlug(slugFromTitle(title))}}>Tạo lại từ tên</Button>}</div>
  </div>
 </div>;
}
