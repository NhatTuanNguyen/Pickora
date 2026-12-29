import { test,expect } from "@playwright/test";
test("search, filters, empty state, compare and detail",async({page})=>{
 await page.goto("/");
 await expect(page.getByRole("heading",{name:/Chọn đúng/})).toBeVisible();
 await expect(page.getByText("11 kết quả")).toBeVisible();
 await page.getByRole("searchbox",{name:"Tìm phụ kiện"}).fill("den ban");
 await expect(page.getByRole("heading",{name:"Đèn bàn hoặc đèn màn hình"})).toBeVisible();
 await page.getByRole("searchbox").fill("zzzz");
 await expect(page.getByRole("heading",{name:"Không tìm thấy phụ kiện"})).toBeVisible();
 await page.getByRole("button",{name:"Xóa bộ lọc"}).click();
 await page.getByRole("button",{name:"Kết nối & sạc",exact:true}).click();
 await expect(page.getByText("3 kết quả")).toBeVisible();
 await page.getByRole("button",{name:"So sánh Hub USB-C đa cổng"}).click();
 await page.getByRole("button",{name:"So sánh Bộ sạc đa cổng USB-C"}).click();
 await page.getByRole("button",{name:"So sánh",exact:true}).click();
 await expect(page.getByRole("dialog")).toBeVisible();
 await expect(page.getByRole("table")).toBeVisible();
 await expect(page.getByRole("columnheader",{name:"Hub USB-C đa cổng"})).toBeVisible();
 await page.getByRole("button",{name:"Đóng"}).click();
 await page.getByRole("button",{name:"Bỏ chọn"}).click();
 await page.getByRole("link",{name:"Hub USB-C đa cổng",exact:true}).click();
 await expect(page.getByRole("heading",{name:"Hub USB-C đa cổng",exact:true})).toBeVisible();
 await expect(page.getByRole("link",{name:"Tìm trên Shopee"}).first()).toHaveAttribute("href",/^https:\/\/shopee\.vn\/search\?/);
 await page.getByRole("link",{name:/Cách chọn hub USB-C/}).click();
 await expect(page.getByRole("heading",{name:"Cách chọn hub USB-C không mua nhầm cổng"})).toBeVisible();
});
test("demo administration, noindex and 404",async({page})=>{
 await page.goto("/admin");await expect(page.getByRole("heading",{name:"Chưa kết nối Supabase."})).toBeVisible();
 await page.goto("/");await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content",/noindex/);
 await page.goto("/san-pham/does-not-exist");await expect(page.getByRole("heading",{name:"Không tìm thấy trang."})).toBeVisible();
});
test("no horizontal overflow",async({page})=>{
 await page.goto("/");await expect(page.getByRole("heading",{name:/Chọn đúng/})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
});

test("verified product discovery, source and disclosure",async({page})=>{await page.goto("/");await page.getByRole("checkbox",{name:"Chỉ mẫu có nguồn thông tin"}).check();await expect(page.getByText("3 kết quả")).toBeVisible();await page.getByRole("link",{name:"Anker 555 USB-C Hub (A8383)",exact:true}).click();await expect(page.getByRole("heading",{name:"Nguồn thông tin"})).toBeVisible();await expect(page.getByRole("link",{name:"Anker — trang sản phẩm"})).toHaveAttribute("href","https://www.anker.com/products/a8383");await expect(page.getByText(/chưa có mã affiliate/i)).toBeVisible()});

test("saved list persists and comparison survives navigation",async({page})=>{
 await page.goto("/");
 await page.getByRole("button",{name:"Lưu Hub USB-C đa cổng"}).click();
 await page.getByRole("button",{name:"So sánh Hub USB-C đa cổng"}).click();
 await page.getByRole("link",{name:"Hub USB-C đa cổng",exact:true}).click();
 await expect(page.getByRole("button",{name:"Bỏ lưu Hub USB-C đa cổng"})).toBeVisible();
 await page.getByRole("link",{name:"Đã lưu (1)"}).click();
 await expect(page.getByRole("heading",{name:"Danh sách đã lưu."})).toBeVisible();
 await expect(page.getByRole("heading",{name:"Hub USB-C đa cổng"})).toBeVisible();
 await page.reload();
 await expect(page.getByRole("heading",{name:"Hub USB-C đa cổng"})).toBeVisible();
 await page.getByRole("button",{name:"Bỏ lưu Hub USB-C đa cổng"}).click();
 await expect(page.getByRole("heading",{name:"Lưu lựa chọn bạn muốn cân nhắc"})).toBeVisible();
 await page.getByRole("link",{name:"Khám phá phụ kiện",exact:true}).first().click();
 await expect(page.getByText("1/3 đã chọn")).toBeVisible();
 await page.getByRole("button",{name:"Bỏ chọn"}).click();
});
