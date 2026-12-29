# Pickora: checklist đưa website lên chạy

Pickora là website tư vấn và tiếp thị liên kết sản phẩm công nghệ, không phải sàn bán hàng trực tiếp. Mỗi liên kết dẫn đến nhà bán; chưa có giỏ hàng, thanh toán hoặc báo cáo doanh thu giả. Đây là hướng dẫn vận hành, không phải xác nhận đã deploy.

## 1. Chạy thử bản mẫu dưới local

Cài Node.js 22 trở lên và Git. Trên Windows PowerShell:

```powershell
git clone https://github.com/NhatTuanNguyen/Pickora.git
cd Pickora
npm.cmd ci
npm.cmd run dev
```

Mở http://localhost:3000. Không có biến Supabase thì trang công khai hiển thị dữ liệu mẫu: 17 mục phụ kiện, trong đó 9 model có nguồn hãng, và 6 bài hướng dẫn. Trang `/admin` sẽ yêu cầu cấu hình. Mặc định không index Google.

## 2. Tạo backend riêng

- [ ] Tạo một Supabase project mới dành riêng cho Pickora. **Không sử dụng DB ViVu/Travel.**
- [ ] Lưu mật khẩu DB trong trình quản lý mật khẩu của bạn; không đưa vào source/chat.
- [ ] Trong SQL Editor của project mới, chạy lần lượt mỗi file **một lần**:
  1. `supabase/migrations/20261229000100_initial_catalog.sql`
  2. `supabase/migrations/20261229000200_product_images.sql`
- [ ] Có thể chạy thêm `supabase/seed.sql` để có danh mục và cẩm nang mẫu. Seed chỉ chèn các ID chưa có, không ghi đè bản ghi đã chỉnh.
- [ ] Kiểm tra Tables: `products`, `articles`, `pickora_admins`; Storage: `pickora-product-images` có giới hạn ảnh 2 MB.
- [ ] Tạo người dùng admin trong Authentication → Users. Tắt public signup nếu không cần tài khoản đọc (khách không phải đăng nhập).
- [ ] Dùng UUID đúng của tài khoản để cấp quyền qua SQL Editor:

```sql
insert into public.pickora_admins(user_id)
values ('<UUID-của-tài-khoản-admin>'::uuid)
on conflict do nothing;
```

Không cần service-role key cho app. Chỉ người có quyền quản trị DB mới được cấp admin; người dùng thông thường không thể tự cấp quyền.

## 3. Kết nối local và kiểm tra admin

Tạo `.env.local` từ `.env.example`. Điền:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_ENABLE_INDEXING=false
```

Dừng và chạy lại dev server. Vào `/admin`, đăng nhập bằng email/password vừa tạo. Kiểm tra tạo bản nháp → xem trước → xuất bản → mở trang public → ẩn lại. Chỉ thử trên bản ghi kiểm thử, không sửa nội dung thật ngoài ý muốn.

## 4. Deploy khi chính bạn sẵn sàng

- [ ] Import **Pickora** vào project Vercel mới, chọn Framework Next.js, branch `main`. Không kết nối nhầm project ViVu.
- [ ] Thêm hai biến Supabase public, `NEXT_PUBLIC_SITE_URL` bằng origin HTTPS Vercel chính thức (không có đường dẫn phía sau) và `NEXT_PUBLIC_ENABLE_INDEXING=false`.
- [ ] Nếu muốn giữ deploy thủ công như ViVu, cấu hình việc build từ Git theo cách bạn muốn trước khi hoạt động; repo Pickora hiện có CI kiểm tra, **không có CD production tự chạy**.
- [ ] Chạy build/deploy theo quyết định của bạn và mở domain thực tế. Không bật index trước khi kiểm tra hoàn chỉnh.
- [ ] Xác nhận URL production không trỏ localhost và không có key/mật khẩu bí mật trong client hoặc Git.

Tài liệu thao tác chính thức: [Supabase Auth SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client), [Vercel Next.js](https://vercel.com/docs/frameworks/full-stack/nextjs).

## 5. User acceptance test (chạy trên project thật trước khi công khai)

| # | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Mở trang chủ trên mobile/desktop | Bố cục không tràn ngang; đọc và bấm nút dễ dàng. |
| 2 | Tìm “den ban”, chọn danh mục | Tìm không phân biệt dấu; lọc đúng và có thông báo khi không có kết quả. |
| 3 | Bật chỉ mẫu có nguồn; mở một model | Thấy nguồn và ngày đối chiếu, phân biệt thông số hãng với trải nghiệm thật. |
| 4 | Chọn 2–3 sản phẩm, mở so sánh | Tiêu chí cùng tên được căn chỉnh; ô thiếu ghi rõ chưa xác nhận. |
| 5 | Sao chép liên kết so sánh, mở trên thiết bị khác | Bảng mở độc lập; không thay đổi danh sách riêng trên thiết bị nhận. |
| 6 | Lưu một món rồi mở Đã lưu; reload | Lựa chọn còn trên thiết bị; bỏ lưu hoạt động. |
| 7 | Gợi ý setup → đổi nhu cầu → bỏ qua 1 mục → lưu bộ | Chỉ các món đã chọn được lưu, không ghi đè món cũ. |
| 8 | Mở liên kết mua của mẫu chưa có affiliate | Chỉ là tìm kiếm thông thường, không được ghi nhận là affiliate. |
| 9 | Truy cập `/admin` chưa đăng nhập | Phải đăng nhập. |
| 10 | Đăng nhập user không có role admin | Bị từ chối quản trị, không xem bản nháp hoặc xuất dữ liệu. |
| 11 | Admin chuyển tab sản phẩm/bài viết, lọc bản nháp | Không tải lại toàn bộ trang, vẫn giữ bộ lọc từng tab. |
| 12 | Tạo sản phẩm mới; nhập tên có dấu | Slug được gợi ý; có thể sửa trước khi lưu. |
| 13 | Nhập link affiliate sai hoặc thiếu nguồn | Báo lỗi rõ, giữ nguyên dữ liệu nhập và ảnh đã chọn. |
| 14 | Tải ảnh JPG/PNG/WebP hợp lệ có quyền sử dụng | Server chuyển ảnh WebP, xem lại được; file giả/quá 2 MB bị từ chối. |
| 15 | Tạo bài viết, thêm/đổi thứ tự mục, chọn sản phẩm liên quan | Bản nháp lưu đúng thứ tự và lựa chọn. |
| 16 | Xem trước sản phẩm/bài viết chưa xuất bản | Chỉ admin xem; nút mua/lưu khách tắt, public chưa hiển thị. |
| 17 | Xuất bản rồi ẩn bản ghi kiểm thử | Trang public và bảng so sánh phản ánh trạng thái; bản nháp vẫn giữ dữ liệu. |
| 18 | Mở hai tab admin chỉnh cùng bản ghi | Bản lưu từ phiên cũ bị từ chối, không ghi đè. |
| 19 | Chọn Tải dữ liệu JSON | Tệp chứa sản phẩm/bài viết gồm cả bản nháp, không chứa tài khoản/mật khẩu. |
| 20 | Đăng xuất và mở lại URL quản trị | Phải đăng nhập lại; không cache dữ liệu quản trị. |

## 6. Chuẩn bị thương mại hóa

- [ ] Đăng ký [Shopee Affiliate](https://affiliate.shopee.vn/) bằng tài khoản của bạn; chỉ nhập URL do chương trình cấp. Pickora chưa có liên kết affiliate thật và không kiểm chứng được việc ghi nhận hoa hồng chỉ từ URL.
- [ ] Bổ sung ảnh sản phẩm có quyền sử dụng trong admin, ghi nguồn phù hợp. Ảnh minh họa hiện tại không phải ảnh đúng model.
- [ ] Đối chiếu thông số, phiên bản hàng, bảo hành và giá thực tại Việt Nam. Không gắn giá hoặc review chưa kiểm tra.
- [ ] Đọc lại trang Minh bạch và kiểm tra người dùng hiểu rõ ngân sách tham khảo, nguồn, affiliate.
- [ ] Chỉ sau khi nội dung thật và UI production đạt UAT, đặt `NEXT_PUBLIC_ENABLE_INDEXING=true` rồi redeploy.
- [ ] Kiểm tra dashboard Affiliate của nhà cung cấp để đo hoa hồng thật; không tạo đơn hay lượt click giả.

## 7. Kiểm thử và sao lưu khi cập nhật

```powershell
npm.cmd run lint
npm.cmd test
npm.cmd run test:db
npm.cmd run build
npx.cmd playwright install chromium
npm.cmd run test:e2e
npm.cmd run test:e2e:admin
npm.cmd audit --omit=dev
```

CI chạy lint, unit test, DB/RLS mô phỏng và build. Hai bộ E2E chạy browser local, trong đó admin dùng máy chủ Supabase giả lập, không thay thế kiểm thử trên Supabase/Vercel thật hoặc thiết bị iPhone/Android vật lý.

Trước khi cập nhật hàng loạt nội dung, trong admin tải JSON để lưu bản ghi (không chứa file ảnh Storage; đây không phải backup toàn bộ DB hay snapshot giao dịch). Dùng tính năng snapshot/backup phù hợp của Supabase và lưu riêng file ảnh đã có quyền sử dụng. Nếu deploy lỗi, rollback bằng commit/release đã ổn định; không tự drop bảng hay xóa dữ liệu production.
