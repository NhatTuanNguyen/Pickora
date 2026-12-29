export function decodeIds(raw:string,max:number):string[]{
  try{
    const parsed:unknown=JSON.parse(raw);
    if(!Array.isArray(parsed))return [];
    return [...new Set(parsed.filter((id):id is string=>typeof id==="string"&&id.length<=90&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)))].slice(0,max);
  }catch{return []}
}
