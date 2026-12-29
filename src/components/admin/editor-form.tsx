"use client";
import { useRef,useState,type FormEvent,type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle,LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { EditorResult } from "@/lib/admin-editor";

export function EditorForm({action,saveLabel,successPath,cancelPath="/admin",children}:{action:(form:FormData)=>Promise<EditorResult>;saveLabel:string;successPath:string;cancelPath?:string;children:ReactNode}){
 const router=useRouter();
 const formRef=useRef<HTMLFormElement>(null);
 const alertRef=useRef<HTMLDivElement>(null);
 const busy=useRef(false);
 const [status,setStatus]=useState<"idle"|"saving"|"saved">("idle");
 const [error,setError]=useState<Extract<EditorResult,{ok:false}>|null>(null);
 function focusField(name:string){
  const control=formRef.current?.elements.namedItem(name);
  if(control instanceof HTMLElement&&!(control instanceof HTMLInputElement&&control.type==="hidden")){
   const detail=control.closest("details");if(detail)detail.open=true;
   control.focus();
  }
  else formRef.current?.querySelector<HTMLElement>('[data-editor-field="'+name+'"] input:not([type=hidden]),[data-editor-field="'+name+'"] textarea')?.focus();
 }
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  if(busy.current)return;
  busy.current=true;
  const data=new FormData(event.currentTarget);
  setError(null);
  setStatus("saving");
  try{
   const result=await action(data);
   if(result.ok){
    setStatus("saved");
    router.replace(successPath);
    return;
   }
   setError(result);
  }catch{
   setError({ok:false,message:"Không nhận được phản hồi từ máy chủ. Dữ liệu chưa được xác nhận đã lưu. Kiểm tra kết nối và thử lại."});
  }
  busy.current=false;
  setStatus("idle");
  requestAnimationFrame(()=>alertRef.current?.focus());
 }
 return <form method="post" onSubmit={submit} ref={formRef} aria-busy={status==="saving"} className="mt-6 space-y-4">
  {error&&<div role="alert" data-testid="editor-error" tabIndex={-1} ref={alertRef} className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 outline-none focus:ring-2 focus:ring-red-500">
   <div className="flex items-start gap-2"><AlertCircle className="mt-0.5 shrink-0" size={18}/><p className="font-semibold">{error.message}</p></div>
   {!!error.issues?.length&&<ul className="mt-3 list-disc space-y-2 pl-6">{error.issues.map(issue=><li key={issue.field}><button type="button" className="font-semibold underline underline-offset-2" onClick={()=>focusField(issue.field)}>{issue.label}</button>: {issue.message}</li>)}</ul>}
  </div>}
  <fieldset disabled={status!=="idle"} className="grid min-w-0 gap-4 disabled:opacity-70">{children}</fieldset>
  <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
   <Button variant="accent" type="submit" disabled={status!=="idle"}>{status!=="idle"&&<LoaderCircle size={17} className="animate-spin"/>}{status==="saving"?"Đang lưu...":status==="saved"?"Đã lưu":saveLabel}</Button>
   {status==="saving"?<Button type="button" variant="outline" disabled>Hủy</Button>:<Button variant="outline" asChild><Link href={cancelPath}>{status==="saved"?"Về quản trị":"Hủy"}</Link></Button>}
   {status==="saving"&&<span role="status" className="text-xs text-subtle">Đang kiểm tra và lưu dữ liệu.</span>}
  </div>
 </form>
}
