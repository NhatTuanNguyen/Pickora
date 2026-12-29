import sharp from "sharp";
import { MAX_PHOTO_BYTES } from "./images.ts";
const allowedTypes=new Set(["image/jpeg","image/png","image/webp"]);
export async function normalizeProductPhoto(file:File):Promise<Buffer>{
 if(!allowedTypes.has(file.type)||file.size===0||file.size>MAX_PHOTO_BYTES)throw new Error("Chỉ nhận JPG, PNG hoặc WebP tối đa 2 MB.");
 const input=Buffer.from(await file.arrayBuffer());
 try{
  const image=sharp(input,{limitInputPixels:24_000_000,failOn:"error"});
  const meta=await image.metadata();
  if(!meta.format||!["jpeg","png","webp"].includes(meta.format)||"image/"+meta.format!==file.type||!meta.width||!meta.height||(meta.pages??1)>1)throw new Error("Unsupported image");
  // Decode and re-encode rather than trust headers or user-supplied extension; strips EXIF and metadata.
  const out=await image.rotate().resize({width:1200,height:900,fit:"inside",withoutEnlargement:true}).webp({quality:82,effort:4}).toBuffer();
  if(out.length===0||out.length>MAX_PHOTO_BYTES)throw new Error("Output too large");
  return out;
 }catch{throw new Error("Ảnh lỗi, quá lớn hoặc không đúng định dạng ảnh tĩnh.")}
}
