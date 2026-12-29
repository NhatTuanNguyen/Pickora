import {defineConfig,devices} from "@playwright/test";
const port=Number(process.env.PICKORA_ADMIN_PORT??3217);
export default defineConfig({testDir:"./tests/e2e-admin",workers:1,retries:0,timeout:60000,use:{...devices["Desktop Chrome"],baseURL:"http://127.0.0.1:"+port,launchOptions:process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE,args:["--no-sandbox","--disable-dev-shm-usage"]}:{}},webServer:{command:"npm run start -- --hostname 127.0.0.1 --port "+port,url:"http://127.0.0.1:"+port,reuseExistingServer:false,timeout:30000}});
