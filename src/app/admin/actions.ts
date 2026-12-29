"use server";
import { redirect } from "next/navigation";
import { revalidatePath,updateTag } from "next/cache";
import { z } from "zod";
import { adminState,createAdminClient } from "@/lib/supabase/server";
import { articleSchema,productSchema,slugSchema } from "@/lib/validation";
import { isSupabaseConfigured } from "@/lib/config";
import { normalizeProductPhoto } from "@/lib/normalize-photo";
import { PHOTO_BUCKET } from "@/lib/images";
import { safeAffiliateUrl } from "@/lib/catalog-types";
const value=(form:FormData,key:string)=>String(form.get(key)??"").trim();
const errorUrl=(url:string,message:string)=>url+"?error="+encodeURIComponent(message);
export async function signIn(form:FormData){
 if(!isSupabaseConfigured)redirect("/admin");
 const parsed=z.object({email:z.email(),password:z.string().min(1).max(200)}).safeParse({email:value(form,"email"),password:String(form.get("password")??"")});
 if(!parsed.success)redirect(errorUrl("/admin/login","Email hoặc mật khẩu không hợp lệ."));
 const client=await createAdminClient();
 const {error}=await client.auth.signInWithPassword(parsed.data);
 if(error)redirect(errorUrl("/admin/login","Không thể đăng nhập. Kiểm tra email và mật khẩu."));
 redirect("/admin");
}
export async function signOut(){if(isSupabaseConfigured){const client=await createAdminClient();await client.auth.signOut()}redirect("/admin/login")}
async function requireAdmin(){const state=await adminState();if(state.kind!=="allowed")redirect("/admin");return state.client;}
function savePath(kind:"san-pham"|"bai-viet",id:string){return "/admin/"+kind+"/"+encodeURIComponent(id);}
function refreshCatalog(){updateTag("catalog");revalidatePath("/");revalidatePath("/da-luu");revalidatePath("/danh-muc/[slug]","page");revalidatePath("/san-pham/[slug]","page");revalidatePath("/bai-viet/[slug]","page");revalidatePath("/admin")}
export async function saveProduct(existingId:string,form:FormData){
 const client=await requireAdmin();
 const path=savePath("san-pham",existingId);
 const link=value(form,"affiliateUrl");
 if(link&&!safeAffiliateUrl(link))redirect(errorUrl(path,"Link affiliate không hợp lệ. Chỉ sử dụng HTTPS Shopee."));
 const sourceUrl=value(form,"sourceUrl"),sourceLabel=value(form,"sourceLabel"),checkedOn=value(form,"checkedOn");
 const evidence=sourceUrl||sourceLabel||checkedOn?{sourceUrl,sourceLabel,checkedOn}:null;
 const data=productSchema.safeParse({id:existingId==="new"?value(form,"id"):existingId,name:value(form,"name"),category:value(form,"category"),tag:value(form,"tag"),budget:value(form,"budget"),description:value(form,"description"),for:value(form,"for"),checks:value(form,"checks").split(/\r?\n/).map(s=>s.trim()).filter(Boolean),trade:value(form,"trade"),query:value(form,"query"),color:"#dce3f0",icon:"product",image:value(form,"image"),affiliateUrl:safeAffiliateUrl(link),evidence});
 if(!data.success)redirect(errorUrl(path,"Kiểm tra lại các trường bắt buộc, độ dài, slug, nguồn, ngày kiểm chứng và liên kết (affiliate cần có nguồn)."));
 let uploadedPath:string|null=null;
 const file=form.get("photo");
 if(file instanceof File&&file.size>0){
  if(form.get("photoRights")!=="on")redirect(errorUrl(path,"Bạn cần xác nhận quyền sử dụng ảnh."));
  let buffer:Buffer;
  try{buffer=await normalizeProductPhoto(file)}catch(error){redirect(errorUrl(path,error instanceof Error?error.message:"Không xử lý được ảnh."))}
  const objectPath=data.data.id+"/"+crypto.randomUUID()+".webp";
  const upload=await client.storage.from(PHOTO_BUCKET).upload(objectPath,buffer,{contentType:"image/webp",cacheControl:"86400",upsert:false});
  if(upload.error)redirect(errorUrl(path,"Không thể tải ảnh. Kiểm tra thiết lập Storage và quyền admin."));
  uploadedPath=objectPath;
  data.data.image="storage:"+objectPath;
 }
 const row={id:data.data.id,payload:data.data,published:form.get("published")==="on",updated_at:new Date().toISOString()};
 const result=existingId==="new"?await client.from("products").insert(row):await client.from("products").update(row).eq("id",existingId).eq("updated_at",value(form,"version")).select("id").single();
 if(result.error){
  if(uploadedPath){
   // If the write committed despite a lost response, never delete the referenced image.
   const existing=await client.from("products").select("payload").eq("id",data.data.id).maybeSingle();
   if(!existing.error){
    if(existing.data?.payload?.image==="storage:"+uploadedPath){refreshCatalog();redirect("/admin?success=product");}
    const cleanup=await client.storage.from(PHOTO_BUCKET).remove([uploadedPath]);
    if(cleanup.error)console.warn("Could not clean up newly uploaded unattached image");
   }else console.warn("Upload may be attached; preserving it after an ambiguous write.");
  }
  redirect(errorUrl(path,existingId==="new"?"Không thể tạo. Slug có thể đã tồn tại.":"Không thể lưu. Dữ liệu có thể đã bị chỉnh sửa; tải lại trước khi lưu."));
 }
 refreshCatalog();redirect("/admin?success=product");
}
export async function saveArticle(existingId:string,form:FormData){
 const client=await requireAdmin();
 const path=savePath("bai-viet",existingId);
 let points:unknown;
 try{points=JSON.parse(value(form,"points"))}catch{redirect(errorUrl(path,"Nội dung phải theo cấu trúc JSON mẫu."))}
 const data=articleSchema.safeParse({id:existingId==="new"?value(form,"id"):existingId,title:value(form,"title"),category:value(form,"category"),time:value(form,"time"),intro:value(form,"intro"),points,products:value(form,"products").split(",").map(s=>s.trim()).filter(Boolean)});
 if(!data.success)redirect(errorUrl(path,"Kiểm tra tiêu đề, slug, JSON nội dung và sản phẩm liên quan."));
 const row={id:data.data.id,payload:data.data,published:form.get("published")==="on",updated_at:new Date().toISOString()};
 const result=existingId==="new"?await client.from("articles").insert(row):await client.from("articles").update(row).eq("id",existingId).eq("updated_at",value(form,"version")).select("id").single();
 if(result.error)redirect(errorUrl(path,"Không thể lưu. Slug hoặc phiên bản dữ liệu có thể đã thay đổi."));
 refreshCatalog();redirect("/admin?success=article");
}
export async function setPublished(kind:"products"|"articles",id:string,published:boolean){
 const client=await requireAdmin();
 if(!["products","articles"].includes(kind)||!slugSchema.safeParse(id).success||typeof published!=="boolean")redirect("/admin");
 const {error}=await client.from(kind).update({published,updated_at:new Date().toISOString()}).eq("id",id).select("id").single();
 if(error)redirect(errorUrl("/admin","Không thể thay đổi trạng thái."));
 refreshCatalog();redirect("/admin?success=status");
}
