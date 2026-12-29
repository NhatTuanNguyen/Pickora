import { notFound,redirect } from "next/navigation";
import Link from "next/link";
import { CATEGORIES, type Product } from "@/lib/catalog-types";
import { adminState } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Field,FormPanel } from "@/components/admin/form-fields";
import Image from "next/image";
import { OptionalPhoto } from "@/components/admin/optional-photo";
import { LOCAL_IMAGES,resolveImage,storageObjectPath } from "@/lib/images";
import { saveProduct } from "../../actions";

export const dynamic="force-dynamic";
export default async function ProductEditor({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<{error?:string}>}){
 const state=await adminState();if(state.kind!=="allowed")redirect("/admin");
 const {slug}=await params;const {error}=await searchParams;
 let p:Product|undefined;let published=false,version="";
 if(slug!=="new"){const {data,error}=await state.client.from("products").select("payload,published,updated_at").eq("id",slug).maybeSingle();if(error)throw new Error("Không thể tải sản phẩm");if(!data)notFound();p=data.payload as Product;published=data.published;version=data.updated_at}
 return <FormPanel title={p?"Chỉnh sửa sản phẩm":"Tạo sản phẩm"} error={error}><form action={saveProduct.bind(null,slug)} className="mt-6 grid gap-4">
 <input type="hidden" name="version" value={version}/>{!p&&<Field name="id" label="Slug (VD: ban-phim-abc)" placeholder="ban-phim-abc"/>}
 <Field name="name" label="Tên sản phẩm" value={p?.name}/><div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-1.5 text-sm font-semibold">Danh mục<select name="category" defaultValue={p?.category} className="min-h-11 rounded-xl border border-line bg-white p-3">{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></label><Field name="tag" label="Nhãn ngắn" value={p?.tag}/></div>
 <Field name="budget" label="Ngân sách dự kiến (không phải giá trực tiếp)" value={p?.budget}/><Field name="description" label="Mô tả" textarea value={p?.description}/><Field name="for" label="Phù hợp với" value={p?.for}/><Field name="checks" label="Tiêu chí kiểm tra (mỗi tiêu chí 1 dòng)" textarea value={p?.checks.join("\n")}/><Field name="trade" label="Điểm cần cân nhắc" textarea value={p?.trade}/><Field name="query" label="Từ khóa khi chưa có đường dẫn affiliate" value={p?.query}/>
 <div className="space-y-2"><Image alt="Ảnh hiện tại" src={resolveImage(p?.image??"/images/ban-phim.svg")} width={160} height={120} className="rounded-xl border border-line object-cover" unoptimized/><label className="grid gap-1.5 text-sm font-semibold">Giữ ảnh hiện tại hoặc chọn hình minh họa<select name="image" defaultValue={p?.image??"/images/ban-phim.svg"} className="min-h-11 rounded-xl border border-line bg-white p-3">{p&&storageObjectPath(p.image)&&<option value={p.image}>Giữ ảnh đã tải lên</option>}{LOCAL_IMAGES.map(i=><option key={i} value={"/images/"+i+".svg"}>{i}</option>)}</select></label></div>
 <OptionalPhoto/>
 <div className="space-y-3 rounded-2xl border border-line bg-muted p-4"><h2 className="text-lg font-bold">Nguồn thông tin và xác minh</h2><p className="text-xs text-subtle">Với mẫu sản phẩm cụ thể, ghi nguồn thông số chính hãng và ngày đối chiếu. Không đánh dấu đã thử nếu chưa dùng thực tế. Để trống cả ba trường với hướng dẫn chủng loại.</p><Field name="sourceUrl" label="URL nguồn HTTPS" value={p?.evidence?.sourceUrl??""} required={false}/><Field name="sourceLabel" label="Tên nguồn" value={p?.evidence?.sourceLabel??""} required={false}/><label className="grid gap-1.5 text-sm font-semibold">Ngày kiểm tra<input type="date" name="checkedOn" defaultValue={p?.evidence?.checkedOn??""} max={new Date().toISOString().slice(0,10)} className="min-h-11 rounded-xl border border-line bg-white p-3"/></label></div>
 <Field name="affiliateUrl" label="Link affiliate Shopee (cần có nguồn, không bắt buộc)" value={p?.affiliateUrl??""} required={false} placeholder="https://s.shopee.vn/..."/>
 <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="published" defaultChecked={published}/> Xuất bản</label><p className="text-xs text-subtle">Chỉ bật xuất bản khi đã kiểm tra nội dung. Bạn có thể ẩn mà không xóa dữ liệu.</p><div className="flex gap-2"><Button variant="accent" type="submit">Lưu sản phẩm</Button><Button variant="outline" asChild><Link href="/admin">Hủy</Link></Button></div>
 </form></FormPanel>
}
