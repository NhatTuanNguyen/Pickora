import { z } from "zod";
import { CATEGORIES,safeAffiliateUrl } from "./catalog-types";
export const slugSchema=z.string().min(1).max(90).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/,"Slug chỉ gồm chữ thường, số và dấu gạch ngang.").refine(v=>v!=="new","Slug new được dành riêng.");
const text=(min:number,max:number)=>z.string().trim().min(min).max(max);
export const productSchema=z.object({
 id:slugSchema,name:text(2,140),category:z.enum(CATEGORIES),tag:text(1,70),budget:text(1,100),description:text(10,1000),for:text(3,200),checks:z.array(text(3,400)).min(1).max(12),trade:text(3,1000),query:text(2,150),color:text(1,40),icon:text(1,40),
 image:z.string().regex(/^\/images\/[a-z0-9-]+\.svg$/),
 affiliateUrl:z.string().max(1200).nullable().optional().refine(v=>!v||Boolean(safeAffiliateUrl(v)),"Chỉ chấp nhận liên kết HTTPS hợp lệ của Shopee.")
});
export const articleSchema=z.object({id:slugSchema,title:text(5,180),category:text(1,60),time:text(1,30),intro:text(10,1000),points:z.array(z.tuple([text(2,180),text(10,3000)])).min(1).max(30),products:z.array(slugSchema).max(30)});
