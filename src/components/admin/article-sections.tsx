"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2 } from "lucide-react";
export function ArticleSections({initial}:{initial:[string,string][]}){
 const [points,setPoints]=useState<[string,string][]>(initial.length?initial:[["",""]]);
 return <div data-editor-field="points" className="space-y-3"><div className="flex items-center justify-between gap-2"><p className="text-sm font-bold">Nội dung bài viết</p><Button type="button" variant="outline" size="sm" disabled={points.length>=30} onClick={()=>setPoints(p=>[...p,["",""]])}><Plus size={16}/>Thêm mục</Button></div>
  <input type="hidden" name="points" value={JSON.stringify(points)}/>
  {points.map(([title,body],i)=><div key={i} className="space-y-2 rounded-xl border border-line bg-muted p-3"><div className="flex gap-2"><Input required aria-label={"Tiêu đề mục "+(i+1)} placeholder="Tiêu đề mục" value={title} onChange={e=>setPoints(p=>p.map((v,j)=>j===i?[e.target.value,v[1]]:v))}/><Button type="button" aria-label={"Bỏ mục "+(i+1)} size="icon" variant="outline" disabled={points.length<=1} onClick={()=>setPoints(p=>p.filter((_,j)=>j!==i))}><Trash2 size={16}/></Button></div><textarea aria-label={"Nội dung mục "+(i+1)} required rows={5} placeholder="Nội dung" value={body} onChange={e=>setPoints(p=>p.map((v,j)=>j===i?[v[0],e.target.value]:v))} className="w-full rounded-xl border border-line bg-white p-3 text-sm"/></div>)}
 </div>
}
