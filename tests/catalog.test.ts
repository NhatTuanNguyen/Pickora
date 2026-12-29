import {parseComparisonIds,comparisonPath} from "../src/lib/comparison-link.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { filterProducts, normalizeVietnamese, safeAffiliateUrl, toggleSelection, productLink, hasEvidence, safeSourceUrl, validCheckedOn, type Product } from "../src/lib/catalog-types.ts";
import { productSchema,articleSchema } from "../src/lib/validation.ts";
import articles from "../src/data/articles.json" with {type:"json"};
import products from "../src/data/products.json" with {type:"json"};
const data=products as Product[];
test("search ignores Vietnamese accents and capitalization",()=>{assert.equal(normalizeVietnamese("  ĐÈN BÀN  "),"den ban");assert.ok(filterProducts(data,"den ban","Tất cả").some(p=>p.id==="den"));});
test("search matches multiple words and category together",()=>{assert.ok(filterProducts(data,"hub usb","Kết nối & sạc").some(p=>p.id==="hub"));assert.equal(filterProducts(data,"hub","Âm thanh").length,0)});
test("empty search and no-results",()=>{assert.equal(filterProducts(data,"","Tất cả").length,17);assert.equal(filterProducts(data,"xxxx","Tất cả").length,0)});
test("comparison selection max three and removal",()=>{assert.deepEqual(toggleSelection(["a","b","c"],"d"),["a","b","c"]);assert.deepEqual(toggleSelection(["a","b"],"a"),["b"]);assert.deepEqual(toggleSelection(["a"],"b"),["a","b"])});
test("only HTTPS Shopee domains are allowed",()=>{for(const url of ["javascript:alert(1)","http://shopee.vn","https://shopee.vn.evil.com","https://evil.com/shopee.vn","https://shopee.vn@evil.com","https://evil@shopee.vn","https://shopee.vn:99"])assert.equal(safeAffiliateUrl(url),null,url);assert.ok(safeAffiliateUrl("https://s.shopee.vn/abc"));assert.ok(safeAffiliateUrl("https://shope.ee/abc"));});
test("search link fallback is clearly not an affiliate",()=>{const p=data[0];assert.equal(productLink(p).affiliate,false);assert.ok(productLink(p).url.startsWith("https://shopee.vn/search?keyword="));assert.equal(productLink({...p,affiliateUrl:"https://s.shopee.vn/example"}).affiliate,false);const verified=data.find(x=>x.id==="anker-555-a8383")!;assert.equal(productLink({...verified,affiliateUrl:"https://s.shopee.vn/example"}).affiliate,true)});

test("evidence needs valid source, calendar date, and label",()=>{assert.equal(data.filter(hasEvidence).length,9);assert.equal(safeSourceUrl("javascript:alert(1)"),null);assert.equal(safeSourceUrl("https://foo@example.com"),null);assert.equal(validCheckedOn("2026-02-30"),false);assert.equal(validCheckedOn("9999-01-01"),false)});

test("all seed payloads pass production validation and affiliate requires evidence",()=>{for(const p of data)assert.ok(productSchema.safeParse(p).success,p.id);for(const a of articles)assert.ok(articleSchema.safeParse(a).success,a.id);assert.equal(productSchema.safeParse({...data[0],affiliateUrl:"https://s.shopee.vn/abc"}).success,false);assert.equal(productSchema.safeParse({...data[0],id:"new"}).success,false);assert.equal(productSchema.safeParse({...data[0],evidence:{sourceUrl:"https://example.com",sourceLabel:"",checkedOn:"2026-12-29"}}).success,false);});

test("stored list sanitizes malformed and tampered values",async()=>{const {decodeIds}=await import("../src/lib/stored-ids.ts");assert.deepEqual(decodeIds("not json",3),[]);assert.deepEqual(decodeIds('["a","a","../private","b","c","d",9]',3),["a","b","c"]);assert.deepEqual(decodeIds('{"id":"a"}',3),[])});

test("category slugs unique and every product category has a page",async()=>{const {CATEGORY_INFO,categoryBySlug}=await import("../src/lib/categories.ts");assert.equal(new Set(CATEGORY_INFO.map(c=>c.slug)).size,4);for(const p of data)assert.ok(CATEGORY_INFO.some(c=>c.name===p.category));assert.equal(categoryBySlug("does-not-exist"),undefined)});

test("editor validation maps errors to the correct visible fields",async()=>{const {validationFailure}=await import("../src/lib/admin-editor.ts");const result=validationFailure([{path:["evidence","checkedOn"],code:"custom"},{path:["points",0,1],code:"too_small",minimum:10},{path:["points",1,0],code:"too_small",minimum:2},{path:[],code:"custom"}]);assert.equal(result.ok,false);if(!result.ok)assert.deepEqual(result.issues?.map(v=>v.field),["checkedOn","points","affiliateUrl"])});


test("comparison uses only source-backed specs, normalizes labels and shows missing information",async()=>{const {comparisonSpecRows,todayVietnam}=await import("../src/lib/catalog-types.ts");const k2=data.find(p=>p.id==="keychron-k2-v2-hot-swap")!,v1=data.find(p=>p.id==="keychron-v1-max")!;const rows=comparisonSpecRows([k2,v1,data[0]]);assert.deepEqual(rows.find(r=>r.label==="Bố cục")?.values,["75%","75%",null]);assert.ok(rows.find(r=>r.label==="Kết nối")?.values[1]?.includes("2.4 GHz"));assert.equal(todayVietnam(new Date("2026-12-28T18:00:00Z")),"2026-12-29");assert.equal(validCheckedOn("2026-12-29",new Date("2026-12-28T18:00:00Z")),true);const noSource={...data[0],specs:[{label:"Bố cục",value:"75%"}]};assert.equal(productSchema.safeParse(noSource).success,false);assert.equal(productSchema.safeParse({...k2,specs:[{label:"Kết nối",value:"Dây"},{label:"ket noi",value:"Bluetooth"}]}).success,false)});
test("spec editor parses colon-separated pairs without dropping colons in values",async()=>{const {parseSpecsInput}=await import("../src/lib/admin-editor.ts");assert.deepEqual(parseSpecsInput("Kết nối: USB-C: 1 cổng\n\nBố cục: 75%"),[{label:"Kết nối",value:"USB-C: 1 cổng"},{label:"Bố cục",value:"75%"}]);assert.equal(parseSpecsInput("Sai định dạng"),null)});

test("shareable comparison slugs are sanitized, ordered, unique and bounded",()=>{
 assert.deepEqual(parseComparisonIds("hub,hub,../admin,chuot,ban-phim,den"),["hub","chuot","ban-phim"]);
 assert.deepEqual(parseComparisonIds(["hub","chuot"]),[]);
 assert.deepEqual(parseComparisonIds("a".repeat(701)),[]);
 assert.equal(comparisonPath(["hub","chuot","hub"]),"/so-sanh?ids=hub%2Cchuot");
});

import {slugFromTitle} from "../src/lib/admin-editor.ts";
test("admin slug suggestions handle Vietnamese, reserved and long values",()=>{assert.equal(slugFromTitle("  Đèn bàn & góc học tập! "),"den-ban-goc-hoc-tap");assert.equal(slugFromTitle("new"),"new-item");assert.equal(slugFromTitle("--- 💻 ---"),"");assert.ok(slugFromTitle("Đèn ".repeat(50)).length<=90);assert.ok(!slugFromTitle("Đèn ".repeat(50)).endsWith("-"))});

import {SETUP_PROFILES,resolveSetup,appendSetupSaved} from "../src/lib/setup-planner.ts";
test("setup suggestions use existing products, preserve order and skip missing entries",()=>{
 for(const profile of SETUP_PROFILES){
  const all=resolveSetup(profile,data);
  assert.equal(all.length,4);
  assert.ok(all.every(slot=>slot.options.length>0));
  assert.equal(new Set(all.flatMap(slot=>slot.options.map(p=>p.id))).size,all.flatMap(slot=>slot.options).length);
 }
 const first=SETUP_PROFILES[0];
 const missing=resolveSetup(first,data.filter(p=>p.id!=="keychron-v1-max"));
 assert.equal(missing[0].options[0].id,"keychron-k2-v2-hot-swap");
 assert.ok(resolveSetup(first,[]).every(slot=>slot.options.length===0));
 assert.deepEqual(appendSetupSaved(["a","b"],["b","c","d","d"],3),{ids:["a","b","c"],added:1,overflow:1});
});

import {normalizeSiteUrl,canIndexCatalog} from "../src/lib/config.ts";
test("indexing requires configured data and a valid HTTPS origin",()=>{
 assert.equal(normalizeSiteUrl(" https://pickora.example/ "),"https://pickora.example");
 assert.equal(normalizeSiteUrl("http://localhost:3000"),"http://localhost:3000");
 assert.equal(normalizeSiteUrl("https://name:secret@pickora.example"),null);
 assert.equal(normalizeSiteUrl("https://pickora.example/some-path"),null);
 assert.equal(normalizeSiteUrl("javascript:alert(1)"),null);
 assert.equal(normalizeSiteUrl("http://pickora.example"),null);
 assert.equal(canIndexCatalog("true",true,"https://pickora.example"),true);
 assert.equal(canIndexCatalog("true",false,"https://pickora.example"),false);
 assert.equal(canIndexCatalog("true",true,"http://localhost:3000"),false);
 assert.equal(canIndexCatalog("false",true,"https://pickora.example"),false);
});

import {collectExportRows,ExportChangedError,ExportLimitError} from "../src/lib/admin-export.ts";
test("content export paginates consistently and refuses partial or oversized exports",async()=>{
 const content=[1,2,3,4,5];
 const calls:number[]=[];
 assert.deepEqual(await collectExportRows(async(start,end)=>{calls.push(start);return {rows:content.slice(start,end+1),total:content.length}},2,10),content);
 assert.deepEqual(calls,[0,2,4]);
 await assert.rejects(collectExportRows(async()=>({rows:[1],total:11}),2,10),ExportLimitError);
 await assert.rejects(collectExportRows(async start=>({rows:[1],total:start===0?3:4}),1,10),ExportChangedError);
 await assert.rejects(collectExportRows(async()=>({rows:[],total:2}),2,10),ExportChangedError);
});
