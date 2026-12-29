import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { normalizeProductPhoto } from "../src/lib/normalize-photo.ts";
import { MAX_PHOTO_BYTES,resolveImage,isValidImageRef } from "../src/lib/images.ts";
test("photo references cannot point to arbitrary external URLs",()=>{
 const ref="storage:hub/11111111-1111-4111-8111-111111111111.webp";
 assert.ok(isValidImageRef(ref));assert.ok(isValidImageRef("/images/hub.svg"));
 for(const bad of ["https://evil.example/test.png","/images/../secret.svg","storage:../abc.webp","storage:hub/abc.html"])assert.equal(isValidImageRef(bad),false);
 assert.equal(resolveImage(ref,"https://project.supabase.co"),"https://project.supabase.co/storage/v1/object/public/pickora-product-images/hub/11111111-1111-4111-8111-111111111111.webp");
 assert.equal(resolveImage(ref,"javascript:alert(1)"),"/images/placeholder.svg");
});
test("normalize a real synthetic PNG, resize to WebP, reject spoofed and oversized data",async()=>{
 const source=await sharp({create:{width:1600,height:1000,channels:3,background:"#dce6ff"}}).png().toBuffer();
 const output=await normalizeProductPhoto(new File([new Uint8Array(source)],"test.png",{type:"image/png"}));
 const meta=await sharp(output).metadata();assert.equal(meta.format,"webp");assert.equal(meta.width,1200);assert.equal(meta.height,750);
 await assert.rejects(normalizeProductPhoto(new File(["<svg></svg>"],"malicious.svg",{type:"image/png"})));
 await assert.rejects(normalizeProductPhoto(new File([new Uint8Array(MAX_PHOTO_BYTES+1)],"huge.png",{type:"image/png"})));
 await assert.rejects(normalizeProductPhoto(new File([new Uint8Array(source)],"lie.jpeg",{type:"image/jpeg"})));
});
