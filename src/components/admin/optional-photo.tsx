"use client";
import { useState } from "react";
import { MAX_PHOTO_BYTES } from "@/lib/images";
export function OptionalPhoto(){
 const [chosen,setChosen]=useState(false),[message,setMessage]=useState("");
 return <div className="space-y-3 rounded-2xl border border-line bg-muted p-4">
  <h2 className="text-lg font-bold">Ảnh sản phẩm thật (tùy chọn)</h2>
  <p className="text-sm text-subtle">Chọn JPG, PNG hoặc WebP tối đa 2 MB. Ảnh được chuyển WebP, giảm kích thước và loại bỏ metadata trước khi lưu. Ảnh sẽ có URL công khai.</p>
  <label className="grid gap-1.5 text-sm font-semibold">Tải ảnh<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={event=>{const file=event.target.files?.[0];setMessage("");if(file&&(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>MAX_PHOTO_BYTES)){event.target.value="";setChosen(false);setMessage("Chọn JPG, PNG hoặc WebP tối đa 2 MB.");return}setChosen(!!file)}} className="w-full min-w-0 rounded-xl border border-line bg-white p-2 text-sm file:mr-2 file:rounded-lg file:border-0 file:bg-muted file:px-3 file:py-2"/></label>
  {message&&<p role="alert" className="text-sm text-red-700">{message}</p>}
  <label className="flex items-start gap-2 text-sm"><input name="photoRights" type="checkbox" required={chosen} disabled={!chosen} className="mt-1"/><span>Tôi xác nhận có quyền sử dụng ảnh này công khai và không chứa thông tin riêng tư.</span></label>
 </div>
}
