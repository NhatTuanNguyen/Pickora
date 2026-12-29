import type { Metadata } from "next";
import Link from "next/link";
import { adminState } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { signIn } from "../actions";
export const metadata:Metadata={title:"Đăng nhập quản trị",robots:{index:false,follow:false}};
export const dynamic="force-dynamic";
export default async function AdminLogin({searchParams}:{searchParams:Promise<{error?:string}>}){
 const state=await adminState();if(state.kind==="setup"||state.kind==="allowed"||state.kind==="denied")redirect("/admin");
 const {error}=await searchParams;
 return <main id="main" className="mx-auto max-w-md px-4 py-14"><div className="rounded-3xl border border-line bg-white p-6 sm:p-8"><p className="text-xs font-extrabold uppercase tracking-widest text-accent">Pickora Admin</p><h1 className="mt-2 text-3xl font-bold">Đăng nhập</h1><p className="mt-2 text-sm text-subtle">Dành cho người quản trị được cấp quyền.</p>{error&&<p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}<form action={signIn} className="mt-6 grid gap-4"><label className="grid gap-1.5 text-sm font-semibold">Email<Input required name="email" type="email" autoComplete="username"/></label><label className="grid gap-1.5 text-sm font-semibold">Mật khẩu<Input required name="password" type="password" autoComplete="current-password"/></label><Button variant="accent" type="submit">Đăng nhập</Button></form><Link className="mt-5 inline-block text-sm font-semibold text-accent" href="/">Về trang chủ</Link></div></main>
}
