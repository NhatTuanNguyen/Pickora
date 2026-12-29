import { createServerClient } from "@supabase/ssr";
import { NextResponse,type NextRequest } from "next/server";
import { isSupabaseConfigured,supabaseUrl,supabaseKey } from "@/lib/config";
import { adminCookieOptions } from "@/lib/supabase/admin-cookie";

export async function proxy(request:NextRequest){
 let response=NextResponse.next({request});
 if(isSupabaseConfigured){
  const client=createServerClient(supabaseUrl!,supabaseKey!,{
   cookieOptions:adminCookieOptions,
   cookies:{
    getAll:()=>request.cookies.getAll(),
    setAll(updates,headers){
     updates.forEach(({name,value})=>request.cookies.set(name,value));
     response=NextResponse.next({request});
     updates.forEach(({name,value,options})=>response.cookies.set(name,value,options));
     Object.entries(headers).forEach(([key,value])=>response.headers.set(key,value));
    }
   }
  });
  // Refresh and verify claims per Supabase SSR guidance. Admin actions still check the
  // current Auth user and admin membership independently before every privileged operation.
  await client.auth.getClaims();
 }
 response.headers.set("Cache-Control","private, no-store, no-cache, max-age=0, must-revalidate");
 response.headers.set("X-Robots-Tag","noindex, nofollow, noarchive");
 return response;
}
export const config={matcher:["/admin/:path*"]};
