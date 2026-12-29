import { decodeIds } from "./stored-ids.ts";

export function parseComparisonIds(value:string|string[]|undefined):string[]{
 if(typeof value!=="string"||!value||value.length>700)return [];
 return decodeIds(JSON.stringify(value.split(",")),3);
}
export function comparisonPath(ids:string[]){
 return "/so-sanh?"+new URLSearchParams({ids:parseComparisonIds(ids.join(",")).join(",")}).toString();
}
