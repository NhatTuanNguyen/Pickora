type Page<T>={rows:T[];total:number|null};

export class ExportLimitError extends Error{}
export class ExportChangedError extends Error{}

// Offset pagination with a stable ordering. Abort rather than silently exporting
// a truncated catalog if the count changes or the configured limit is exceeded.
export async function collectExportRows<T>(
 fetchPage:(start:number,end:number)=>Promise<Page<T>>,
 pageSize=200,maxRows=10000
):Promise<T[]>{
 const all:T[]=[];
 let expected:number|null=null;
 while(true){
  const page=await fetchPage(all.length,all.length+pageSize-1);
  if(page.total!==null){
   if(page.total>maxRows)throw new ExportLimitError("Catalog export exceeds limit.");
   if(expected!==null&&expected!==page.total)throw new ExportChangedError("Catalog count changed.");
   expected=page.total;
  }
  if(all.length+page.rows.length>maxRows)throw new ExportLimitError("Catalog export exceeds limit.");
  all.push(...page.rows);
  if(expected!==null){
   if(all.length>expected)throw new ExportChangedError("Catalog count changed.");
   if(all.length===expected)return all;
   if(page.rows.length===0)throw new ExportChangedError("Catalog count changed.");
  }else if(page.rows.length<pageSize)return all;
 }
}
