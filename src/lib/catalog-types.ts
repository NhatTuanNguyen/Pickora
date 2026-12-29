export const CATEGORIES = ["Bàn phím & chuột", "Góc làm việc", "Kết nối & sạc", "Âm thanh"] as const;
export type Category = typeof CATEGORIES[number];
export interface Evidence { sourceUrl:string; sourceLabel:string; checkedOn:string; }
export interface Product {
  id: string;
  name: string;
  category: Category;
  tag: string;
  budget: string;
  description: string;
  for: string;
  checks: string[];
  trade: string;
  query: string;
  color: string;
  icon: string;
  image: string;
  affiliateUrl?: string | null;
  evidence?: Evidence | null;
}
export interface Article {
  id: string;
  title: string;
  category: string;
  time: string;
  intro: string;
  points: [string,string][];
  products: string[];
}
export function normalizeVietnamese(value:string){
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[đĐ]/g,"d").toLowerCase().trim();
}
export function filterProducts(products:Product[],query:string,category:Category|"Tất cả"){
  const words=normalizeVietnamese(query).split(/\s+/).filter(Boolean);
  return products.filter(p=>(category==="Tất cả"||p.category===category)&&words.every(q=>normalizeVietnamese([p.name,p.category,p.description,p.tag].join(" ")).includes(q)));
}
export function toggleSelection(ids:string[],id:string,max=3){
  if(ids.includes(id))return ids.filter(x=>x!==id);
  return ids.length<max?[...ids,id]:ids;
}
export function safeAffiliateUrl(url:string|null|undefined):string|null{
  if(!url)return null;
  try {const u=new URL(url);const host=u.hostname.toLowerCase();if(u.protocol!=="https:"||u.username||u.password||u.port)return null;
    return host==="shopee.vn"||host.endsWith(".shopee.vn")||host==="shope.ee"||host.endsWith(".shope.ee")?u.href:null;
  }catch{return null;}
}
export function safeSourceUrl(url:string|null|undefined):string|null{
  if(!url)return null;
  try {const u=new URL(url);return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&u.hostname.includes(".")?u.href:null;}catch{return null;}
}
export function validCheckedOn(value:string){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const time=Date.parse(value+"T00:00:00Z");
  return Number.isFinite(time)&&new Date(time).toISOString().slice(0,10)===value&&value<=new Date().toISOString().slice(0,10);
}
export function hasEvidence(product:Product):boolean{
 const e=product.evidence;
 return Boolean(e&&typeof e.sourceLabel==="string"&&e.sourceLabel.trim()&&safeSourceUrl(e.sourceUrl)&&validCheckedOn(e.checkedOn));
}
export const formatCheckedOn=(value:string)=>value.split("-").reverse().join("/");
export function productLink(product:Product){
  const affiliate=hasEvidence(product)?safeAffiliateUrl(product.affiliateUrl):null;
  return {url:affiliate??"https://shopee.vn/search?keyword="+encodeURIComponent(product.query),affiliate:!!affiliate};
}
