import {createMock} from "./supabase-mock.mjs";
import {spawn} from "node:child_process";
const mockPort=Number(process.env.PICKORA_MOCK_PORT??3216);
const appPort=Number(process.env.PICKORA_ADMIN_PORT??3217);
const server=await createMock(mockPort);
const env={...process.env,NEXT_PUBLIC_SUPABASE_URL:"http://127.0.0.1:"+mockPort,NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:"fixture-only-no-real-key",NEXT_PUBLIC_ENABLE_INDEXING:"false",PICKORA_ADMIN_PORT:String(appPort)};
async function run(args){const code=await new Promise((resolve,reject)=>{const processHandle=spawn(process.execPath,args,{stdio:"inherit",env});processHandle.once("error",reject);processHandle.once("exit",resolve)});if(code!==0)throw new Error("Process failed "+code)}
try{if(process.env.PICKORA_SKIP_FIXTURE_BUILD!=="1")await run(["node_modules/next/dist/bin/next","build"]);await run(["node_modules/@playwright/test/cli.js","test","-c","playwright.admin.config.ts"])}catch(error){console.error(error);process.exitCode=1}finally{server.close()}
