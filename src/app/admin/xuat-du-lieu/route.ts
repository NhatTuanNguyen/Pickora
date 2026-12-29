import {NextResponse} from "next/server";
import {adminState,createAdminClient} from "@/lib/supabase/server";
import {collectExportRows,ExportLimitError,ExportChangedError} from "@/lib/admin-export";
import {todayVietnam} from "@/lib/catalog-types";

export const dynamic="force-dynamic";
const privateHeaders={"Cache-Control":"private, no-store, no-cache, max-age=0","X-Robots-Tag":"noindex, nofollow, noarchive"};
type Client=Awaited<ReturnType<typeof createAdminClient>>;
type Table="products"|"articles";
type ContentRow={id:string;payload:unknown;published:boolean;sort_order:number;updated_at:string};

function error(message:string,status:number){
 return NextResponse.json({error:message},{status,headers:privateHeaders});
}
function loadRows(client:Client,table:Table){
 return collectExportRows<ContentRow>(async(start,end)=>{
  const {data,error,count}=await client.from(table).select("id,payload,published,sort_order,updated_at",{count:"exact"}).order("id").range(start,end);
  if(error||!data)throw new Error("Unable to export content.");
  return {rows:data as ContentRow[],total:count};
 });
}
export async function GET(){
 const state=await adminState();
 if(state.kind==="setup")return error("Chưa cấu hình Supabase.",503);
 if(state.kind==="login")return error("Cần đăng nhập.",401);
 if(state.kind==="denied")return error("Không có quyền quản trị.",403);
 try{
  const [products,articles]=await Promise.all([loadRows(state.client,"products"),loadRows(state.client,"articles")]);
  const now=new Date();
  const body=JSON.stringify({schemaVersion:1,exportedAt:now.toISOString(),products,articles},null,2);
  return new Response(body,{headers:{...privateHeaders,"Content-Type":"application/json; charset=utf-8","Content-Disposition":'attachment; filename="pickora-content-'+todayVietnam(now)+'.json"'}});
 }catch(cause){
  if(cause instanceof ExportLimitError)return error("Danh mục vượt giới hạn xuất 10.000 mục mỗi loại. Hãy dùng công cụ sao lưu cơ sở dữ liệu.",413);
  if(cause instanceof ExportChangedError)return error("Dữ liệu thay đổi trong lúc xuất. Hãy thử lại.",409);
  return error("Không thể xuất dữ liệu. Vui lòng thử lại.",500);
 }
}
