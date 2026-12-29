import { defineConfig, devices } from "@playwright/test";
const port=Number(process.env.PLAYWRIGHT_PORT||3210);
export default defineConfig({
 testDir:"./tests/e2e",fullyParallel:false,retries:0,workers:1,
 use:{baseURL:"http://127.0.0.1:"+port,trace:"retain-on-failure",launchOptions:process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE,args:["--no-sandbox","--disable-dev-shm-usage"]}:{}},
 projects:[{name:"desktop",use:{...devices["Desktop Chrome"]}},{name:"mobile",use:{...devices["iPhone 13"],defaultBrowserType:"chromium"}}],
 webServer:{command:"npm run start -- --hostname 127.0.0.1 --port "+port,url:"http://127.0.0.1:"+port,reuseExistingServer:!process.env.CI,timeout:30000,env:{NEXT_PUBLIC_SUPABASE_URL:"",NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:""}}
});
