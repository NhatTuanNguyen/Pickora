"use server";
import { redirect } from "next/navigation";
import { revalidatePath,updateTag } from "next/cache";
import { z } from "zod";
import { adminState,createAdminClient } from "@/lib/supabase/server";
import { articleSchema,productSchema,slugSchema } from "@/lib/validation";
import { isSupabaseConfigured } from "@/lib/config";
import { normalizeProductPhoto } from "@/lib/normalize-photo";
import { PHOTO_BUCKET } from "@/lib/images";
import { editorFailure,editorIssue,validationFailure,parseSpecsInput,type EditorResult } from "@/lib/admin-editor";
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
const conflictMessage="Không thể lưu. Dữ liệu có thể đã bị chỉnh sửa từ phiên khác. Sao chép nội dung đang nhập trước khi tải lại để đối chiếu.";
const preserveText=(v:unknown,fallback:string)=>typeof v==="string"&&v.trim().length>0&&v.length<=40?v:fallback;
function refreshCatalog(){updateTag("catalog");revalidatePath("/");revalidatePath("/da-luu");revalidatePath("/so-sanh");revalidatePath("/goi-y");revalidatePath("/danh-muc/[slug]","page");revalidatePath("/san-pham/[slug]","page");revalidatePath("/bai-viet/[slug]","page");revalidatePath("/admin")}
export async function saveProduct(existingId:string,form:FormData):Promise<EditorResult>{
 const client=await requireAdmin();
 const version=value(form,"version");
 const previous=existingId==="new"?null:await client.from("products").select("payload,updated_at").eq("id",existingId).maybeSingle();
 if(previous&&(previous.error||!previous.data||previous.data.updated_at!==version))return editorFailure(conflictMessage);
 const previousPayload=previous?.data?.payload??{};
 const link=value(form,"affiliateUrl");
 if(link&&!safeAffiliateUrl(link))return editorFailure("Link affiliate không hợp lệ. Dữ liệu bạn nhập được giữ nguyên.",[editorIssue("affiliateUrl","Chỉ sử dụng HTTPS Shopee.")]);
 const sourceUrl=value(form,"sourceUrl"),sourceLabel=value(form,"sourceLabel"),checkedOn=value(form,"checkedOn");
 const evidence=sourceUrl||sourceLabel||checkedOn?{sourceUrl,sourceLabel,checkedOn}:null;
 const specs=parseSpecsInput(value(form,"specs"));
 if(specs===null)return editorFailure("Thông số chưa đúng định dạng.",[editorIssue("specs","Mỗi dòng phải gồm Tên: Giá trị.")]);
 const data=productSchema.safeParse({id:existingId==="new"?value(form,"id"):existingId,name:value(form,"name"),category:value(form,"category"),tag:value(form,"tag"),budget:value(form,"budget"),description:value(form,"description"),for:value(form,"for"),checks:value(form,"checks").split(/\r?\n/).map(s=>s.trim()).filter(Boolean),trade:value(form,"trade"),query:value(form,"query"),color:preserveText(previousPayload.color,"#dce3f0"),icon:preserveText(previousPayload.icon,"product"),image:value(form,"image"),affiliateUrl:safeAffiliateUrl(link),evidence,specs});
 if(!data.success)return validationFailure(data.error.issues);
 let uploadedPath:string|null=null;
 const file=form.get("photo");
 if(file instanceof File&&file.size>0){
  if(form.get("photoRights")!=="on")return editorFailure("Bạn cần xác nhận quyền sử dụng ảnh.",[editorIssue("photoRights","Xác nhận quyền sử dụng công khai.")]);
  let buffer:Buffer;
  try{buffer=await normalizeProductPhoto(file)}catch(error){return editorFailure("Không xử lý được ảnh.",[editorIssue("photo",error instanceof Error?error.message:"Chọn lại ảnh hợp lệ.")])}
  const objectPath=data.data.id+"/"+crypto.randomUUID()+".webp";
  const upload=await client.storage.from(PHOTO_BUCKET).upload(objectPath,buffer,{contentType:"image/webp",cacheControl:"86400",upsert:false});
  if(upload.error)return editorFailure("Không thể tải ảnh. Kiểm tra thiết lập Storage và quyền admin. Dữ liệu nhập được giữ nguyên.");
  uploadedPath=objectPath;
  data.data.image="storage:"+objectPath;
 }
 const row={id:data.data.id,payload:{...previousPayload,...data.data},published:form.get("published")==="on",updated_at:new Date().toISOString()};
 const result=existingId==="new"?await client.from("products").insert(row):await client.from("products").update(row).eq("id",existingId).eq("updated_at",version).select("id").single();
 if(result.error){
  if(uploadedPath){
   // If the write committed despite a lost response, never delete the referenced image.
   const existing=await client.from("products").select("payload").eq("id",data.data.id).maybeSingle();
   if(!existing.error){
    if(existing.data?.payload?.image==="storage:"+uploadedPath){refreshCatalog();return {ok:true};}
    const cleanup=await client.storage.from(PHOTO_BUCKET).remove([uploadedPath]);
    if(cleanup.error)console.warn("Could not clean up newly uploaded unattached image");
   }else console.warn("Upload may be attached; preserving it after an ambiguous write.");
  }
  return editorFailure(existingId==="new"?"Không thể tạo. Slug có thể đã tồn tại. Kiểm tra lại trước khi lưu.":conflictMessage);
 }
 refreshCatalog();return {ok:true};
}
export async function saveArticle(existingId:string,form:FormData):Promise<EditorResult>{
 const client=await requireAdmin();
 const version=value(form,"version");
 const previous=existingId==="new"?null:await client.from("articles").select("payload,updated_at").eq("id",existingId).maybeSingle();
 if(previous&&(previous.error||!previous.data||previous.data.updated_at!==version))return editorFailure(conflictMessage);
 let points:unknown;
 try{points=JSON.parse(value(form,"points"))}catch{return editorFailure("Nội dung bài viết chưa hợp lệ.",[editorIssue("points","Kiểm tra các mục nội dung.")])}
 const data=articleSchema.safeParse({id:existingId==="new"?value(form,"id"):existingId,title:value(form,"title"),category:value(form,"category"),time:value(form,"time"),intro:value(form,"intro"),points,products:[...new Set(value(form,"products").split(",").map(s=>s.trim()).filter(Boolean))]});
 if(!data.success)return validationFailure(data.error.issues);
 if(data.data.products.length){
  const linked=await client.from("products").select("id").in("id",data.data.products);
  if(linked.error)return editorFailure("Không thể kiểm tra sản phẩm liên quan. Vui lòng thử lại.");
  const found=new Set((linked.data??[]).map(row=>row.id));
  const missing=data.data.products.filter(id=>!found.has(id));
  if(missing.length)return editorFailure("Có sản phẩm liên quan chưa tồn tại.",[editorIssue("products","Kiểm tra slug: "+missing.join(", "))]);
 }
 const row={id:data.data.id,payload:{...(previous?.data?.payload??{}),...data.data},published:form.get("published")==="on",updated_at:new Date().toISOString()};
 const result=existingId==="new"?await client.from("articles").insert(row):await client.from("articles").update(row).eq("id",existingId).eq("updated_at",version).select("id").single();
 if(result.error)return editorFailure(existingId==="new"?"Không thể tạo. Slug có thể đã tồn tại. Kiểm tra lại trước khi lưu.":conflictMessage);
 refreshCatalog();return {ok:true};
}
export async function setPublished(kind:"products"|"articles",id:string,published:boolean,version:string){
 const client=await requireAdmin();
 if(!["products","articles"].includes(kind)||!slugSchema.safeParse(id).success||typeof published!=="boolean")redirect("/admin");
 const tab="/admin?tab="+kind;
 const {error}=await client.from(kind).update({published,updated_at:new Date().toISOString()}).eq("id",id).eq("updated_at",version).select("id").single();
 if(error)redirect(tab+"&error="+encodeURIComponent("Không thể thay đổi trạng thái. Nội dung có thể đã được cập nhật; kiểm tra lại trước khi thử."));
 refreshCatalog();redirect(tab+"&success=status");
}
