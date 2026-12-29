import { createServerClient } from "@supabase/ssr";
import { NextResponse,type NextRequest } from "next/server";
import { isSupabaseConfigured,supabaseUrl,supabaseKey } from "@/lib/config";
export async function proxy(request:NextRequest){
 let response=NextResponse.next({request});
 if(!isSupabaseConfigured)return response;
 const client=createServerClient(supabaseUrl!,supabaseKey!,{cookies:{
  getAll:()=>request.cookies.getAll(),
  setAll(updates){updates.forEach(({name,value})=>request.cookies.set(name,value));response=NextResponse.next({request});updates.forEach(({name,value,options})=>response.cookies.set(name,value,options));}
 }});
 await client.auth.getUser();
 return response;
}
export const config={matcher:["/admin/:path*"]};
