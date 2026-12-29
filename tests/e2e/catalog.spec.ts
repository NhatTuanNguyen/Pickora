import { test,expect } from "@playwright/test";
test("search, filters, empty state, compare and detail",async({page})=>{
 await page.goto("/");
 await expect(page.getByRole("heading",{name:/Chọn đúng/})).toBeVisible();
 await expect(page.getByText("17 kết quả")).toBeVisible();
 await page.getByRole("searchbox",{name:"Tìm phụ kiện"}).fill("den ban");
 await expect(page.getByRole("heading",{name:"Đèn bàn hoặc đèn màn hình"})).toBeVisible();
 await page.getByRole("searchbox").fill("zzzz");
 await expect(page.getByRole("heading",{name:"Không tìm thấy phụ kiện"})).toBeVisible();
 await page.getByRole("button",{name:"Xóa bộ lọc"}).click();
 await page.getByRole("button",{name:"Kết nối & sạc",exact:true}).click();
 await expect(page.getByText("4 kết quả")).toBeVisible();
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

test("verified product discovery, source and disclosure",async({page})=>{await page.goto("/");await page.getByRole("checkbox",{name:"Chỉ mẫu có nguồn thông tin"}).check();await expect(page.getByText("9 kết quả")).toBeVisible();await page.getByRole("link",{name:"Anker 555 USB-C Hub (A8383)",exact:true}).click();await expect(page.getByRole("heading",{name:"Nguồn thông tin"})).toBeVisible();await expect(page.getByRole("link",{name:"Anker — trang sản phẩm"})).toHaveAttribute("href","https://www.anker.com/products/a8383");await expect(page.getByText(/chưa có mã affiliate/i)).toBeVisible()});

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

test("category navigation is deep-linkable and preserves comparison",async({page})=>{
 await page.goto("/");
 await page.getByRole("link",{name:/Bàn phím & chuột.*6 lựa chọn/}).click();
 await expect(page).toHaveURL(/\/danh-muc\/ban-phim-chuot/);
 await expect(page.getByRole("heading",{name:"Bàn phím & chuột",exact:true})).toBeVisible();
 await expect(page.getByText("6 kết quả")).toBeVisible();
 await page.getByText("3 điều cần kiểm tra trước khi mua").click();
 await expect(page.getByText("Kiểm tra kích thước tay và bố cục bàn phím.")).toBeVisible();
 await page.getByText("3 điều cần kiểm tra trước khi mua").click();
 await page.getByRole("button",{name:"So sánh Logitech Signature M650"}).click();
 await page.getByRole("link",{name:"Kết nối & sạc",exact:true}).click();
 await expect(page.getByText("4 kết quả")).toBeVisible();
 await page.getByRole("button",{name:"So sánh Hub USB-C đa cổng"}).click();
 await page.getByRole("button",{name:"So sánh",exact:true}).click();
 await expect(page.getByRole("columnheader",{name:"Logitech Signature M650"})).toBeVisible();
});
test("compact homepage remains responsive at common widths",async({page},testInfo)=>{
 test.skip(testInfo.project.name!=="desktop","Desktop resizes the viewport in this test");
 await page.goto("/");
 for(const width of [320,375,390,430,768,1280]){
  await page.setViewportSize({width,height:844});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  await expect(page.getByRole("link",{name:"Tìm sản phẩm",exact:true})).toBeVisible();
  await expect(page.getByRole("link",{name:"Khám phá ngay"})).toBeVisible();
 }
});


test("model comparison displays aligned official specs and missing values",async({page})=>{
 await page.goto("/");
 await page.getByRole("button",{name:"Bàn phím & chuột",exact:true}).click();
 await page.getByRole("button",{name:"So sánh Keychron K2 (V2 Hot-swappable)"}).click();
 await page.getByRole("button",{name:"So sánh Keychron V1 Max"}).click();
 await page.getByRole("button",{name:"So sánh",exact:true}).click();
 const table=page.getByRole("table");
 await expect(table.getByText("Thông số từ hãng")).toBeVisible();
 const row=table.getByRole("row").filter({has:page.getByRole("rowheader",{name:"Bố cục",exact:true})});
 await expect(row.getByRole("cell",{name:"75%",exact:true})).toHaveCount(2);
 await expect(table.getByRole("cell",{name:/2.4 GHz, Bluetooth/})).toBeVisible();
 await expect(table.getByText("Chưa xác nhận / không áp dụng",{exact:true}).first()).toBeVisible();
 await page.getByRole("button",{name:"Đóng"}).click();
 await page.getByRole("link",{name:"Keychron V1 Max",exact:true}).click();
 await expect(page.getByRole("heading",{name:"Thông số theo hãng"})).toBeVisible();
 await expect(page.getByText("QMK/VIA / Keychron Launcher",{exact:true})).toBeVisible();
});

test("comparison link opens independently and can be copied or manually selected",async({page})=>{
 await page.goto("/#catalog");
 await page.getByRole("button",{name:"So sánh Keychron V1 Max"}).click();
 await page.getByRole("button",{name:"So sánh Keychron K2 (V2 Hot-swappable)"}).click();
 await page.getByRole("button",{name:"So sánh",exact:true}).click();
 await page.getByRole("link",{name:"Mở bảng để chia sẻ"}).click();
 await expect(page).toHaveURL(/\/so-sanh\?ids=/);
 await expect(page.getByRole("heading",{name:"So sánh phụ kiện."})).toBeVisible();
 const table=page.getByRole("table");
 await expect(table.getByRole("columnheader",{name:"Keychron V1 Max",exact:true})).toBeVisible();
 if((page.viewportSize()?.width??1280)<640){
  await expect(page.getByText("Vuốt ngang để xem các sản phẩm còn lại.")).toBeVisible();
  const region=page.getByRole("region",{name:"Bảng so sánh, cuộn ngang để xem"});
  await region.evaluate(el=>{el.scrollLeft=el.scrollWidth});
  await expect.poll(()=>region.evaluate(el=>el.scrollLeft)).toBeGreaterThan(0);
 }
 await page.evaluate(()=>Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:()=>Promise.reject(new Error("fixture blocked clipboard"))}}));
 await page.getByRole("button",{name:"Sao chép liên kết"}).click();
 await expect(page.getByLabel(/Trình duyệt không cho phép sao chép tự động/)).toHaveValue(/\/so-sanh\?ids=/);
 const shared=page.url();
 await page.evaluate(()=>sessionStorage.clear());
 await page.goto(shared);
 await expect(page.getByRole("table").getByRole("columnheader",{name:"Keychron V1 Max"})).toBeVisible();
 await page.goto("/#catalog");
 await expect(page.getByText("2/3 đã chọn")).toHaveCount(0);
 await page.getByRole("button",{name:"Lưu Keychron V1 Max"}).click();
 await page.getByRole("button",{name:"Lưu Keychron K2 (V2 Hot-swappable)"}).click();
 await page.getByRole("link",{name:"Đã lưu (2)"}).click();
 await page.getByRole("button",{name:"So sánh Keychron V1 Max"}).click();
 await page.getByRole("button",{name:"So sánh Keychron K2 (V2 Hot-swappable)"}).click();
 await page.getByRole("link",{name:"So sánh",exact:true}).click();
 await expect(page.getByRole("table").getByRole("columnheader",{name:"Keychron K2 (V2 Hot-swappable)"})).toBeVisible();
 await page.goto("/so-sanh?ids=hub,missing-product,chuot");
 await expect(page.getByText("1 lựa chọn không còn hiển thị.")).toBeVisible();
 await expect(page.getByRole("table")).toBeVisible();
 await page.goto("/so-sanh?ids=hub,missing-product");
 await expect(page.getByRole("heading",{name:"Cần ít nhất hai phụ kiện để so sánh"})).toBeVisible();
 await expect(page.getByRole("table")).toHaveCount(0);
 await page.goto("/so-sanh?ids=../admin");
 await expect(page.getByRole("heading",{name:"Cần ít nhất hai phụ kiện để so sánh"})).toBeVisible();
});

test("setup planner lets readers tailor a bundle and save only chosen products",async({page})=>{
 await page.goto("/");
 await page.getByRole("button",{name:"Lưu Hub USB-C đa cổng"}).click();
 await page.getByRole("link",{name:"Gợi ý theo nhu cầu"}).click();
 await expect(page).toHaveURL(/\/goi-y$/);
 await expect(page.getByRole("heading",{name:"Gợi ý bộ phụ kiện."})).toBeVisible();
 await expect(page.getByText("4/4 món được chọn")).toBeVisible();
 await page.getByText("Kiểm tra trước khi mua",{exact:true}).click();
 await expect(page.getByText(/Đo kích thước bàn/)).toBeVisible();
 await page.getByText("Kiểm tra trước khi mua",{exact:true}).click();
 await page.getByLabel("Lựa chọn bàn phím").selectOption("keychron-k2-v2-hot-swap");
 await page.getByLabel("Lựa chọn ánh sáng").selectOption("");
 await expect(page.getByText("3/4 món được chọn")).toBeVisible();
 await page.getByRole("button",{name:"Di động",exact:true}).click();
 await expect(page.getByRole("heading",{name:"Làm việc linh hoạt ngoài nhà"})).toBeVisible();
 await page.getByRole("button",{name:"Tại nhà",exact:true}).click();
 await expect(page.getByLabel("Lựa chọn bàn phím")).toHaveValue("keychron-k2-v2-hot-swap");
 await expect(page.getByLabel("Lựa chọn ánh sáng")).toHaveValue("");
 await page.getByRole("button",{name:"Lưu bộ này"}).click();
 await expect(page.getByText("Đã lưu thêm 3 món vào danh sách của bạn.")).toBeVisible();
 await page.getByRole("button",{name:"Lưu bộ này"}).click();
 await expect(page.getByText("Các món đã chọn đều có trong danh sách đã lưu.")).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth===innerWidth)).toBe(true);
 await page.locator("main").getByRole("link",{name:"Đã lưu (4)"}).click();
 await expect(page.getByRole("heading",{name:"Hub USB-C đa cổng",exact:true})).toBeVisible();
 await expect(page.getByRole("heading",{name:"Keychron K2 (V2 Hot-swappable)",exact:true})).toBeVisible();
 await expect(page.getByRole("heading",{name:"Logitech Signature M650",exact:true})).toBeVisible();
 await expect(page.getByRole("heading",{name:"Giá đỡ laptop điều chỉnh",exact:true})).toBeVisible();
 await expect(page.getByRole("heading",{name:"BenQ ScreenBar Halo 2",exact:true})).toHaveCount(0);
});


test("public and admin pages send safe browser headers",async({page})=>{
 const home=await page.goto("/");
 const headers=home!.headers();
 expect(headers["x-content-type-options"]).toBe("nosniff");
 expect(headers["x-frame-options"]).toBe("DENY");
 expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
 expect(headers["permissions-policy"]).toContain("camera=()");
 expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
 expect(headers["x-powered-by"]).toBeUndefined();
 const admin=await page.goto("/admin");
 expect(admin!.headers()["cache-control"]).toContain("no-store");
 expect(admin!.headers()["x-robots-tag"]).toContain("noindex");
 const exportResponse=await page.request.get("/admin/xuat-du-lieu");
 expect(exportResponse.status()).toBe(503);
});
