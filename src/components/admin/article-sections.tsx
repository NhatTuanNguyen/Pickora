"use client";
import { useRef,useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowDown,ArrowUp,Plus,Trash2 } from "lucide-react";

type Section={id:number;title:string;body:string};
export function ArticleSections({initial}:{initial:[string,string][]}){
 const [points,setPoints]=useState<Section[]>(()=>(initial.length?initial:[["",""]]).map(([title,body],id)=>({id,title,body})));
 const nextId=useRef(points.length);
 function add(){const id=nextId.current++;setPoints(p=>[...p,{id,title:"",body:""}])}
 function update(id:number,field:"title"|"body",value:string){setPoints(p=>p.map(v=>v.id===id?{...v,[field]:value}:v))}
 function move(id:number,direction:-1|1){setPoints(p=>{
  const index=p.findIndex(v=>v.id===id),target=index+direction;
  if(index<0||target<0||target>=p.length)return p;
  const result=[...p];[result[index],result[target]]=[result[target],result[index]];return result;
 })}
 return <div data-editor-field="points" className="space-y-3">
  <div className="flex items-center justify-between gap-2"><p className="text-sm font-bold">Nội dung bài viết</p><Button type="button" variant="outline" size="sm" disabled={points.length>=30} onClick={add}><Plus size={16}/>Thêm mục</Button></div>
  <input type="hidden" name="points" value={JSON.stringify(points.map(p=>[p.title,p.body]))}/>
  {points.map((point,i)=><div key={point.id} className="space-y-2 rounded-xl border border-line bg-muted p-3">
   <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs font-bold text-subtle">Mục {i+1}/{points.length}</span><div className="flex gap-1">
    <Button type="button" aria-label={"Di chuyển mục "+(i+1)+" lên"} size="icon" variant="outline" disabled={i===0} onClick={()=>move(point.id,-1)}><ArrowUp size={16}/></Button>
    <Button type="button" aria-label={"Di chuyển mục "+(i+1)+" xuống"} size="icon" variant="outline" disabled={i===points.length-1} onClick={()=>move(point.id,1)}><ArrowDown size={16}/></Button>
    <Button type="button" aria-label={"Bỏ mục "+(i+1)} size="icon" variant="outline" disabled={points.length<=1} onClick={()=>setPoints(p=>p.filter(v=>v.id!==point.id))}><Trash2 size={16}/></Button>
   </div></div>
   <Input required aria-label={"Tiêu đề mục "+(i+1)} placeholder="Tiêu đề mục" value={point.title} onChange={e=>update(point.id,"title",e.target.value)}/>
   <textarea aria-label={"Nội dung mục "+(i+1)} required rows={5} placeholder="Nội dung" value={point.body} onChange={e=>update(point.id,"body",e.target.value)} className="w-full rounded-xl border border-line bg-white p-3 text-sm"/>
  </div>)}
 </div>;
}
