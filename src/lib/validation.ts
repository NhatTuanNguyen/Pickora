import { z } from "zod";
import { isValidImageRef } from "./images.ts";
import { CATEGORIES,safeAffiliateUrl,safeSourceUrl,validCheckedOn,normalizeVietnamese } from "./catalog-types.ts";
export const slugSchema=z.string().min(1).max(90).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/,"Slug chỉ gồm chữ thường, số và dấu gạch ngang.").refine(v=>v!=="new","Slug new được dành riêng.");
const text=(min:number,max:number)=>z.string().trim().min(min).max(max);
export const productSchema=z.object({
 id:slugSchema,name:text(2,140),category:z.enum(CATEGORIES),tag:text(1,70),budget:text(1,100),description:text(10,1000),for:text(3,200),checks:z.array(text(3,400)).min(1).max(12),trade:text(3,1000),query:text(2,150),color:text(1,40),icon:text(1,40),
 image:z.string().refine(isValidImageRef,"Hình ảnh không hợp lệ."),
 specs:z.array(z.object({label:text(1,60).refine(v=>!v.includes(":")),value:text(1,240)})).max(12).refine(v=>new Set(v.map(s=>normalizeVietnamese(s.label))).size===v.length,"Thông số không được trùng tên.").nullable().optional(),
 evidence:z.object({sourceUrl:z.string().max(1200).refine(v=>!!safeSourceUrl(v)),sourceLabel:text(2,180),checkedOn:z.string().refine(validCheckedOn)}).nullable().optional(),
 affiliateUrl:z.string().max(1200).nullable().optional().refine(v=>!v||Boolean(safeAffiliateUrl(v)),"Chỉ chấp nhận liên kết HTTPS hợp lệ của Shopee.")
}).refine(p=>!p.affiliateUrl||!!p.evidence,"Cần nguồn thông tin đã đối chiếu trước khi gắn affiliate.")
.refine(p=>!p.specs?.length||!!p.evidence,{message:"Thông số cần có nguồn đã đối chiếu.",path:["specs"]});
export const articleSchema=z.object({id:slugSchema,title:text(5,180),category:text(1,60),time:text(1,30),intro:text(10,1000),points:z.array(z.tuple([text(2,180),text(10,3000)])).min(1).max(30),products:z.array(slugSchema).max(30)});
