import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { isSupabaseConfigured,supabaseUrl,supabaseKey } from "@/lib/config";
import { adminCookieOptions } from "./admin-cookie";
export async function createAdminClient(){
 if(!isSupabaseConfigured)throw new Error("Supabase chưa được cấu hình.");
 const jar=await cookies();
 return createServerClient(supabaseUrl!,supabaseKey!,{cookieOptions:adminCookieOptions,cookies:{getAll(){return jar.getAll()},setAll(updates){try{updates.forEach(({name,value,options})=>jar.set(name,value,options))}catch{/* Server Component cannot write; proxy handles refresh. */}}}});
}
export async function adminState(){
 if(!isSupabaseConfigured)return {kind:"setup" as const};
 const client=await createAdminClient();
 const {data,error}=await client.auth.getUser();
 if(error||!data.user)return {kind:"login" as const};
 const role=await client.rpc("is_pickora_admin");
 if(role.error||role.data!==true)return {kind:"denied" as const};
 return {kind:"allowed" as const,client,user:data.user};
}
