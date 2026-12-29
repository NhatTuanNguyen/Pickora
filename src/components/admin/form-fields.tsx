import { Input } from "@/components/ui/input";
import type { ReactNode } from "react";
export function Field({name,label,value="",placeholder,required=true,textarea=false}:{name:string;label:string;value?:string;placeholder?:string;required?:boolean;textarea?:boolean}){
 return <label className="grid min-w-0 gap-1.5 text-sm font-semibold">{label}{textarea?<textarea name={name} defaultValue={value} placeholder={placeholder} required={required} rows={4} className="min-h-24 w-full rounded-xl border border-line bg-white p-3 font-normal leading-relaxed"/>:<Input name={name} defaultValue={value} placeholder={placeholder} required={required} className="font-normal"/>}</label>
}
export function FormPanel({children,title,error}:{children:ReactNode;title:string;error?:string}){
 return <main id="main" className="mx-auto max-w-4xl px-4 py-8 sm:px-8"><div className="rounded-3xl border border-line bg-white p-5 sm:p-8"><h1 className="text-3xl font-bold">{title}</h1>{error&&<p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}{children}</div></main>
}
