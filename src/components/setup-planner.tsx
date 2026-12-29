"use client";
import {useMemo,useState} from "react";
import Image from "next/image";
import Link from "next/link";
import {ArrowUpRight,BookmarkCheck,CheckCircle2,ChevronDown,Headphones,Home,Laptop,PackageOpen} from "lucide-react";
import {Button} from "@/components/ui/button";
import {SETUP_PROFILES,appendSetupSaved,resolveSetup} from "@/lib/setup-planner";
import {hasEvidence,type Product} from "@/lib/catalog-types";
import {resolveImage,storageObjectPath} from "@/lib/images";
import {useSavedProducts} from "@/lib/use-stored-ids";

const icons={home:Home,mobile:Laptop,meeting:Headphones};

export function SetupPlanner({products}:{products:Product[]}){
 const [profileId,setProfileId]=useState(SETUP_PROFILES[0].id);
 const [choices,setChoices]=useState<Record<string,string>>({});
 const [saved,setSaved]=useSavedProducts();
 const [message,setMessage]=useState("");
 const profile=SETUP_PROFILES.find(v=>v.id===profileId)??SETUP_PROFILES[0];
 const slots=useMemo(()=>resolveSetup(profile,products),[profile,products]);
 const resolved=slots.map(slot=>{
  const key=profile.id+":"+slot.id;
  const selected=choices[key]??slot.options[0]?.id??"";
  return {...slot,key,selected:slot.options.find(p=>p.id===selected)};
 });
 const selectedIds=resolved.flatMap(slot=>slot.selected?[slot.selected.id]:[]);
 function save(){
  let outcome={added:0,overflow:0};
  setSaved(previous=>{const result=appendSetupSaved(previous,selectedIds);outcome=result;return result.ids});
  setMessage(outcome.overflow
   ? "Đã lưu "+outcome.added+" món mới. Danh sách đã đủ 30 món; "+outcome.overflow+" món chưa được lưu."
   : outcome.added?"Đã lưu thêm "+outcome.added+" món vào danh sách của bạn.":"Các món đã chọn đều có trong danh sách đã lưu.");
 }
 return <>
  <nav aria-label="Nhu cầu sử dụng" className="grid grid-cols-3 gap-2 rounded-2xl border border-line bg-white p-2">
   {SETUP_PROFILES.map(item=>{const Icon=icons[item.id as keyof typeof icons];return <Button type="button" key={item.id} variant={profileId===item.id?"default":"ghost"} aria-pressed={profileId===item.id} className="h-auto min-w-0 flex-col gap-1 px-1 py-3 sm:flex-row sm:gap-2" onClick={()=>{setProfileId(item.id);setMessage("")}}>{Icon&&<Icon size={20}/>}<span className="text-xs sm:text-sm">{item.label}</span></Button>})}
  </nav>
  <div className="mt-3 rounded-2xl border border-line bg-white p-4 sm:p-6">
   <h2 className="text-xl font-extrabold sm:text-3xl">{profile.title}</h2>
   <p className="mt-2 max-w-3xl text-sm leading-relaxed text-subtle">{profile.description}</p>
   <details className="group mt-3 rounded-xl bg-blue-50 p-3 text-sm text-blue-950"><summary className="flex cursor-pointer list-none items-center gap-2 font-bold"><CheckCircle2 size={18} className="shrink-0"/><span className="flex-1">Kiểm tra trước khi mua</span><ChevronDown className="shrink-0 transition-transform group-open:rotate-180" size={18}/></summary><p className="mt-2 leading-relaxed">{profile.check}</p></details>
  </div>
  <div className="mt-3 grid gap-3 md:grid-cols-2">
   {resolved.map((slot,index)=><section key={slot.key} className="min-w-0 rounded-2xl border border-line bg-white p-4 sm:p-5">
    <div className="flex items-center gap-2"><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-sm font-bold text-accent">{index+1}</span><h3 className="text-lg font-bold">{slot.label}</h3></div>
    <p className="mt-2 text-sm leading-relaxed text-subtle">{slot.why}</p>
    {slot.options.length?<>
     <label className="mt-3 grid gap-1.5 text-xs font-semibold">Lựa chọn {slot.label.toLowerCase()}
      <select aria-label={"Lựa chọn "+slot.label.toLowerCase()} className="min-h-11 w-full min-w-0 rounded-xl border border-line bg-white px-3 py-2.5 text-sm font-normal" value={slot.selected?.id??""} onChange={e=>{setChoices(old=>({...old,[slot.key]:e.target.value}));setMessage("")}}>
       {slot.options.map(p=><option value={p.id} key={p.id}>{p.name}</option>)}<option value="">Không cần mục này</option>
      </select>
     </label>
     {slot.selected?<div className="mt-3 flex min-w-0 items-center gap-3 rounded-xl border border-line bg-muted p-3">
      <div className="relative shrink-0"><Image alt={(storageObjectPath(slot.selected.image)?"Ảnh ":"Minh họa ")+slot.selected.name} src={resolveImage(slot.selected.image)} width={76} height={57} unoptimized className="aspect-[4/3] rounded-lg object-cover"/>{!storageObjectPath(slot.selected.image)&&<span className="absolute bottom-0 left-0 rounded-br-md bg-white/90 px-1 text-[9px] text-subtle">Minh họa</span>}</div>
      <div className="min-w-0 flex-1"><p className="text-sm font-bold leading-snug">{slot.selected.name}</p><p className="mt-0.5 text-xs text-subtle">{hasEvidence(slot.selected)?"Có nguồn hãng":"Hướng dẫn chọn mua"} · {slot.selected.budget}</p><Link className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-accent underline underline-offset-2" href={"/san-pham/"+slot.selected.id}>Xem chi tiết <ArrowUpRight size={13}/></Link></div>
     </div>:<p className="mt-3 rounded-xl bg-muted p-3 text-xs text-subtle">Đã bỏ qua; không cần mua thêm nếu thiết bị hiện có đủ dùng.</p>}
    </>:<p className="mt-3 flex items-center gap-2 rounded-xl bg-muted p-3 text-sm text-subtle"><PackageOpen size={18}/>Chưa có gợi ý đang xuất bản cho mục này.</p>}
   </section>)}
  </div>
  <aside className="mt-5 rounded-2xl border border-line bg-white p-4 sm:p-6">
   <div className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-lg font-bold">{selectedIds.length}/{slots.length} món được chọn</p><p className="mt-1 text-xs text-subtle">Không cộng tổng giá vì đây là ngân sách tham khảo, không phải giá bán.</p></div><Button variant="accent" disabled={!selectedIds.length} type="button" onClick={save}><BookmarkCheck size={18}/>Lưu bộ này</Button><Button variant="outline" asChild><Link href="/da-luu">Đã lưu ({saved.length})</Link></Button></div>
   {message&&<p role="status" className="mt-3 rounded-xl bg-blue-50 p-3 text-sm font-medium text-blue-950">{message}</p>}
  </aside>
 </>;
}
