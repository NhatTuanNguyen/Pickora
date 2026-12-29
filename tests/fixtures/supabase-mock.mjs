// Test-only local HTTP fixture. No hosted Supabase credentials or real accounts.
import http from "node:http";
import {createHmac} from "node:crypto";
import {readFile} from "node:fs/promises";
import sharp from "sharp";
const testPassword="fixture-only-password";
const users={
 "admin@example.test":{id:"00000000-0000-4000-8000-000000000001",email:"admin@example.test",aud:"authenticated",role:"authenticated",app_metadata:{provider:"email",providers:["email"]},user_metadata:{},created_at:"2026-01-01T00:00:00Z",identities:[]},
 "reader@example.test":{id:"00000000-0000-4000-8000-000000000002",email:"reader@example.test",aud:"authenticated",role:"authenticated",app_metadata:{provider:"email",providers:["email"]},user_metadata:{},created_at:"2026-01-01T00:00:00Z",identities:[]}
};
const encode=value=>Buffer.from(JSON.stringify(value)).toString("base64url");
const fixtureSigningKey="fixture-only-signing-key";
const sign=input=>createHmac("sha256",fixtureSigningKey).update(input).digest("base64url");
function getUser(req){
 try{
  const token=String(req.headers.authorization??"").replace(/^Bearer /,"");
  const [header,payload,signature]=token.split(".");
  if(!header||!payload||!signature||signature!==sign(header+"."+payload))return null;
  const {sub,exp,aud}=JSON.parse(Buffer.from(payload,"base64url").toString());
  if(aud!=="authenticated"||exp<=Math.floor(Date.now()/1000))return null;
  return Object.values(users).find(u=>u.id===sub)??null;
 }catch{return null}
}
function session(user){
 const exp=Math.floor(Date.now()/1000)+3600;
 const token=encode({alg:"HS256",typ:"JWT"})+"."+encode({sub:user.id,email:user.email,aud:"authenticated",role:"authenticated",exp});
 return {access_token:token+"."+sign(token),token_type:"bearer",expires_in:3600,expires_at:exp,refresh_token:"fixture-refresh-"+user.id,user};
}
const send=(res,code,body,headers={})=>{res.writeHead(code,{"Content-Type":"application/json","Access-Control-Allow-Origin":"*",...headers});res.end(body===undefined?"":JSON.stringify(body))};
const body=async(req)=>{const data=[];for await(const c of req)data.push(c);return Buffer.concat(data)};
const json=async(req)=>JSON.parse((await body(req)).toString()||"{}");
const stripEq=value=>value?.startsWith("eq.")?value.slice(3):undefined;
export async function createMock(port){
 const tables={products:[],articles:[]};
 for(const table of Object.keys(tables)){
  const rows=JSON.parse(await readFile("src/data/"+table+".json","utf8"));
  tables[table]=rows.map((payload,i)=>({id:payload.id,payload,published:true,sort_order:i,updated_at:"2026-12-29T00:00:00.000Z"}));
 }
 const objects=new Map();
 const adminUser=users["admin@example.test"].id;
 const server=http.createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,"http://127.0.0.1:"+port),method=req.method;
   const user=getUser(req),admin=user?.id===adminUser;
   if(url.pathname==="/auth/v1/token"&&method==="POST"){
    const credentials=await json(req);const match=users[credentials.email];
    return match&&credentials.password===testPassword?send(res,200,session(match)):send(res,400,{error:"invalid_grant",error_description:"Invalid credentials"});
   }
   if(url.pathname==="/auth/v1/user"&&method==="GET")return user?send(res,200,user):send(res,401,{message:"Invalid JWT"});
   if(url.pathname==="/auth/v1/logout")return send(res,204);
   if(url.pathname==="/rest/v1/rpc/is_pickora_admin"&&method==="POST")return send(res,200,admin);
   if(url.pathname.startsWith("/rest/v1/")){
    const table=url.pathname.split("/").at(-1);const rows=tables[table];
    if(!rows)return send(res,404,{message:"Not found"});
    const id=stripEq(url.searchParams.get("id")),published=stripEq(url.searchParams.get("published")),version=stripEq(url.searchParams.get("updated_at"));
    const inFilter=url.searchParams.get("id");
    const ids=inFilter?.startsWith("in.(")&&inFilter.endsWith(")")?inFilter.slice(4,-1).split(",").map(v=>v.replace(/^"|"$/g,"")):null;
    const matches=row=>(!ids||ids.includes(row.id))&&(!id||row.id===id)&&(!published||String(row.published)===published)&&(!version||row.updated_at===version);
    if(method==="GET"){
     const filtered=rows.filter(row=>matches(row)&&(admin||row.published)).sort((a,b)=>url.searchParams.get("order")==="id.asc"?a.id.localeCompare(b.id):a.sort_order-b.sort_order||a.id.localeCompare(b.id));
     const offset=Number(url.searchParams.get("offset")??0),limit=Number(url.searchParams.get("limit")??filtered.length);
     const output=filtered.slice(offset,offset+limit);
     if(String(req.headers.accept).includes("vnd.pgrst.object"))return output.length===1?send(res,200,output[0]):send(res,406,{code:"PGRST116",message:"No single row"});
     return send(res,200,output,String(req.headers.prefer).includes("count=exact")?{"Content-Range":output.length?offset+"-"+(offset+output.length-1)+"/"+filtered.length:"*/"+filtered.length}:{});
    }
    if(!admin)return send(res,403,{message:"RLS denied"});
    if(method==="POST"){
     const row=await json(req);
     if(rows.some(existing=>existing.id===row.id))return send(res,409,{message:"Duplicate"});
     rows.push({...row,sort_order:row.sort_order??0});return send(res,201,[]);
    }
    if(method==="PATCH"){
     const patch=await json(req);const selected=rows.filter(matches);selected.forEach(row=>Object.assign(row,patch));
     if(String(req.headers.accept).includes("vnd.pgrst.object"))return selected.length===1?send(res,200,selected[0]):send(res,406,{code:"PGRST116",message:"No single row"});
     return send(res,200,selected);
    }
   }
   const publicPrefix="/storage/v1/object/public/pickora-product-images/",uploadPrefix="/storage/v1/object/pickora-product-images/";
   if(url.pathname.startsWith(publicPrefix)&&method==="GET"){
    const key=url.pathname.slice(publicPrefix.length),data=objects.get(key);if(!data)return send(res,404,{message:"Not found"});
    res.writeHead(200,{"Content-Type":"image/webp","Cache-Control":"public,max-age=60"});return res.end(data);
   }
   if(url.pathname.startsWith(uploadPrefix)&&method==="POST"){
    if(!admin)return send(res,403,{message:"RLS denied"});
    const key=url.pathname.slice(uploadPrefix.length),data=await body(req);
    if(!/^[a-z0-9-]+\/[0-9a-f-]+\.webp$/.test(key)||(await sharp(data).metadata()).format!=="webp")return send(res,400,{message:"Invalid content"});
    objects.set(key,data);return send(res,200,{Key:"pickora-product-images/"+key,Id:"fixture-object"});
   }
   if(url.pathname==="/storage/v1/object/pickora-product-images"&&method==="DELETE"){if(!admin)return send(res,403);const input=await json(req);for(const key of input.prefixes??[])objects.delete(key);return send(res,200,[])}
   return send(res,404,{message:"Unexpected endpoint "+url.pathname});
  }catch(error){console.error("Fixture error",error);return send(res,500,{message:"Fixture error"})}
 });
 await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(port,"127.0.0.1",resolve)});
 return server;
}
