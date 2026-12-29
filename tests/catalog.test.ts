import { test } from "node:test";
import assert from "node:assert/strict";
import { filterProducts, normalizeVietnamese, safeAffiliateUrl, toggleSelection, productLink, hasEvidence, safeSourceUrl, validCheckedOn, type Product } from "../src/lib/catalog-types.ts";
import { productSchema,articleSchema } from "../src/lib/validation.ts";
import articles from "../src/data/articles.json" with {type:"json"};
import products from "../src/data/products.json" with {type:"json"};
const data=products as Product[];
test("search ignores Vietnamese accents and capitalization",()=>{assert.equal(normalizeVietnamese("  ĐÈN BÀN  "),"den ban");assert.ok(filterProducts(data,"den ban","Tất cả").some(p=>p.id==="den"));});
test("search matches multiple words and category together",()=>{assert.ok(filterProducts(data,"hub usb","Kết nối & sạc").some(p=>p.id==="hub"));assert.equal(filterProducts(data,"hub","Âm thanh").length,0)});
test("empty search and no-results",()=>{assert.equal(filterProducts(data,"","Tất cả").length,11);assert.equal(filterProducts(data,"xxxx","Tất cả").length,0)});
test("comparison selection max three and removal",()=>{assert.deepEqual(toggleSelection(["a","b","c"],"d"),["a","b","c"]);assert.deepEqual(toggleSelection(["a","b"],"a"),["b"]);assert.deepEqual(toggleSelection(["a"],"b"),["a","b"])});
test("only HTTPS Shopee domains are allowed",()=>{for(const url of ["javascript:alert(1)","http://shopee.vn","https://shopee.vn.evil.com","https://evil.com/shopee.vn","https://shopee.vn@evil.com","https://evil@shopee.vn","https://shopee.vn:99"])assert.equal(safeAffiliateUrl(url),null,url);assert.ok(safeAffiliateUrl("https://s.shopee.vn/abc"));assert.ok(safeAffiliateUrl("https://shope.ee/abc"));});
test("search link fallback is clearly not an affiliate",()=>{const p=data[0];assert.equal(productLink(p).affiliate,false);assert.ok(productLink(p).url.startsWith("https://shopee.vn/search?keyword="));assert.equal(productLink({...p,affiliateUrl:"https://s.shopee.vn/example"}).affiliate,false);const verified=data.find(x=>x.id==="anker-555-a8383")!;assert.equal(productLink({...verified,affiliateUrl:"https://s.shopee.vn/example"}).affiliate,true)});

test("evidence needs valid source, calendar date, and label",()=>{assert.equal(data.filter(hasEvidence).length,3);assert.equal(safeSourceUrl("javascript:alert(1)"),null);assert.equal(safeSourceUrl("https://foo@example.com"),null);assert.equal(validCheckedOn("2026-02-30"),false);assert.equal(validCheckedOn("9999-01-01"),false)});

test("all seed payloads pass production validation and affiliate requires evidence",()=>{for(const p of data)assert.ok(productSchema.safeParse(p).success,p.id);for(const a of articles)assert.ok(articleSchema.safeParse(a).success,a.id);assert.equal(productSchema.safeParse({...data[0],affiliateUrl:"https://s.shopee.vn/abc"}).success,false);assert.equal(productSchema.safeParse({...data[0],id:"new"}).success,false);assert.equal(productSchema.safeParse({...data[0],evidence:{sourceUrl:"https://example.com",sourceLabel:"",checkedOn:"2026-12-29"}}).success,false);});

test("stored list sanitizes malformed and tampered values",async()=>{const {decodeIds}=await import("../src/lib/stored-ids.ts");assert.deepEqual(decodeIds("not json",3),[]);assert.deepEqual(decodeIds('["a","a","../private","b","c","d",9]',3),["a","b","c"]);assert.deepEqual(decodeIds('{"id":"a"}',3),[])});

test("category slugs unique and every product category has a page",async()=>{const {CATEGORY_INFO,categoryBySlug}=await import("../src/lib/categories.ts");assert.equal(new Set(CATEGORY_INFO.map(c=>c.slug)).size,4);for(const p of data)assert.ok(CATEGORY_INFO.some(c=>c.name===p.category));assert.equal(categoryBySlug("does-not-exist"),undefined)});

test("editor validation maps errors to the correct visible fields",async()=>{const {validationFailure}=await import("../src/lib/admin-editor.ts");const result=validationFailure([{path:["evidence","checkedOn"],code:"custom"},{path:["points",0,1],code:"too_small",minimum:10},{path:["points",1,0],code:"too_small",minimum:2},{path:[],code:"custom"}]);assert.equal(result.ok,false);if(!result.ok)assert.deepEqual(result.issues?.map(v=>v.field),["checkedOn","points","affiliateUrl"])});
