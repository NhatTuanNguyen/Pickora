import { notFound,redirect } from "next/navigation";
import Link from "next/link";
import type { Article } from "@/lib/catalog-types";
import { adminState } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Field,FormPanel } from "@/components/admin/form-fields";
import { ArticleSections } from "@/components/admin/article-sections";
import { saveArticle } from "../../actions";
export const dynamic="force-dynamic";
export default async function ArticleEditor({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<{error?:string}>}){
 const state=await adminState();if(state.kind!=="allowed")redirect("/admin");
 const {slug}=await params;const {error}=await searchParams;
 let a:Article|undefined;let published=false,version="";
 if(slug!=="new"){const {data,error}=await state.client.from("articles").select("payload,published,updated_at").eq("id",slug).maybeSingle();if(error)throw new Error("Không tải được bài viết");if(!data)notFound();a=data.payload as Article;published=data.published;version=data.updated_at}
 return <FormPanel title={a?"Chỉnh sửa bài viết":"Tạo bài viết"} error={error}><form action={saveArticle.bind(null,slug)} className="mt-6 grid gap-4"><input type="hidden" name="version" value={version}/>{!a&&<Field name="id" label="Slug (VD: cach-chon-ban-phim)"/>}
 <Field name="title" label="Tiêu đề" value={a?.title}/><div className="grid gap-4 sm:grid-cols-2"><Field name="category" label="Chủ đề" value={a?.category}/><Field name="time" label="Thời gian đọc (VD: 3 phút)" value={a?.time}/></div><Field name="intro" label="Mở bài" textarea value={a?.intro}/><ArticleSections initial={a?.points??[]}/><Field name="products" label="Slug của các sản phẩm liên quan (phân cách bằng dấu phẩy)" value={a?.products.join(", ")} required={false}/>
 <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="published" defaultChecked={published}/> Xuất bản</label><div className="flex gap-2"><Button variant="accent" type="submit">Lưu bài viết</Button><Button variant="outline" asChild><Link href="/admin">Hủy</Link></Button></div></form></FormPanel>
}
