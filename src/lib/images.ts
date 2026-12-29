export const PHOTO_BUCKET="pickora-product-images";
export const MAX_PHOTO_BYTES=2*1024*1024;
export const LOCAL_IMAGES=["ban-phim","chuot","gia-do","hub","den","tai-nghe","sac","tham"] as const;
const localImagePattern=/^\/images\/(?:ban-phim|chuot|gia-do|hub|den|tai-nghe|sac|tham)\.svg$/;
const storageImagePattern=/^storage:([a-z0-9]+(?:-[a-z0-9]+)*\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp)$/;
export function storageObjectPath(value:string){
 return storageImagePattern.exec(value)?.[1]??null;
}
export function isValidImageRef(value:string){return localImagePattern.test(value)||!!storageObjectPath(value)}
export function resolveImage(value:string,supabaseBase=process.env.NEXT_PUBLIC_SUPABASE_URL){
 if(localImagePattern.test(value))return value;
 const path=storageObjectPath(value);
 if(path&&supabaseBase){
  try{const base=new URL(supabaseBase);if(["https:","http:"].includes(base.protocol)&&!base.username&&!base.password)return base.origin+"/storage/v1/object/public/"+PHOTO_BUCKET+"/"+path}catch{/* fall back */}
 }
 return "/images/placeholder.svg";
}
