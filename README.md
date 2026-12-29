# Pickora

Website tiếng Việt tư vấn mua sắm, so sánh phụ kiện và tiếp thị liên kết. **Không phải cửa hàng trực tiếp**: người mua đi tới Shopee; không quản lý giỏ hàng, thanh toán hoặc hoa hồng giả.

## Tech stack
- Next.js App Router + React + TypeScript
- Tailwind CSS, component shadcn-style (CVA, Radix Slot), Lucide
- Supabase PostgreSQL + Auth + Row Level Security (admin-only). Không có service-role key trong app.
- Mô hình modular monolith; deploy Vercel được, không cần server NestJS/Redis riêng.
- Dữ liệu minh họa có sẵn để chạy không cần tài khoản Supabase.

## Chạy dưới local (Node.js >=22)
```powershell
npm.cmd ci
npm.cmd run dev
```
Mở http://localhost:3000. Linux/macOS có thể dùng npm thay npm.cmd.
```powershell
npm.cmd run lint
npm.cmd test
npm.cmd run test:db
npm.cmd run build
npx.cmd playwright install chromium
npm.cmd run test:e2e
# Playwright tự khởi động bản production đã build.
# Kiểm thử login, RLS app flow, tạo ảnh và xuất bản với Supabase giả lập local:
npm.cmd run test:e2e:admin
```

Lưu ý: test:e2e:admin tự build với mock Supabase trên localhost, không dùng tài khoản thật. Chạy lại npm run build với env phù hợp trước khi deploy hoặc chạy các E2E demo tiếp theo.

## Setup Supabase riêng cho Pickora (không dùng database ViVu)
1. Tạo project Supabase mới, trong SQL Editor chạy file các migration theo thứ tự trong `supabase/migrations/` **mỗi file một lần**. Migration 002 tạo bucket ảnh công khai, giới hạn 2 MB; không xóa dữ liệu.
2. Có thể chạy `supabase/seed.sql` để thêm mẫu 8 loại phụ kiện, 9 mẫu cụ thể có nguồn hãng và 6 hướng dẫn; không ghi đè dữ liệu có sẵn.
3. Authentication → Users → tạo tài khoản admin bằng email + password mạnh (không đưa mật khẩu vào Git). Vô hiệu hóa public signup nếu chỉ quản lý admin. Sao chép UUID đúng của tài khoản.
4. SQL Editor cấp quyền cho **chính xác UUID** đó:
```sql
insert into public.pickora_admins (user_id)
values ('<admin-user-uuid>'::uuid)
on conflict do nothing;
```
5. Copy `.env.example` thành `.env.local`, điền URL project + publishable key. Không dùng key secret/service-role trong frontend. Khởi động lại.
6. Vào `/admin`, đăng nhập admin. Tạo/chỉnh sửa sản phẩm, bài viết, gắn link affiliate chính thức, xuất bản hoặc ẩn. RLS kiểm tra role trong DB; không có public write, admin không thể tự cấp role qua API.
7. Nếu không có env, admin hiện hướng dẫn setup; trang public dùng dữ liệu mẫu. Nếu đã cấu hình nhưng DB lỗi, trang báo lỗi chứ không đánh tráo sang dữ liệu mẫu.

## Deploy Vercel
Import repo Pickora vào một project Vercel mới (không phải ViVu). Framework Next.js. Thêm hai biến Supabase public nói trên; `NEXT_PUBLIC_SITE_URL` là domain dự án. Không cần bật index Google vội. Chỉ đặt `NEXT_PUBLIC_ENABLE_INDEXING=true` sau khi danh mục đã có nội dung và liên kết thật, nguồn verified và quyền chia sẻ phù hợp. Không tự deploy production trong đợt này.

## Affiliate và editorial
- Tạo link từ Shopee Affiliate chính thức, gắn vào admin. Link phải dùng HTTPS đúng miền Shopee và có nguồn thông tin đã đối chiếu. Thông số theo hãng (mỗi dòng Tên: Giá trị) được hiển thị và so sánh theo tiêu chí cùng tên; ô không có dữ liệu ghi rõ chưa xác nhận/không áp dụng. Link chưa có mã được ghi rõ là tìm kiếm thông thường.
- Không tự nhận đã kiểm thử sản phẩm, bịa giá, review, rating hoặc doanh thu. Ngân sách mẫu không phải giá bán.
- Chỉ nhập nguồn/ảnh có quyền sử dụng; MVP dùng minh họa SVG do dự án tự tạo. Admin có thể tải ảnh JPG/PNG/WebP có quyền sử dụng (tối đa 2 MB). Server giải mã, tạo WebP và giảm kích thước; ảnh được lưu trong bucket công khai của Pickora. Không tải ảnh cá nhân/tài liệu nhạy cảm. Ảnh cũ không tự xóa khi thay ảnh; chỉ dọn file mới nếu đã xác nhận bản ghi không tham chiếu file sau lỗi. Nếu không xác minh được, giữ ảnh để tránh mất dữ liệu.
- Site có disclosure, metadata, canonical, sitemap, robots và các trang danh mục có URL riêng, hướng dẫn lựa chọn và bài liên quan. Default noindex. Xem `docs/product-roadmap.md`.

## Quyền riêng tư
Khách đọc/so sánh không cần login, không lưu thông tin cá nhân. Danh sách đã lưu lưu localStorage (tối đa 30 mục), lựa chọn so sánh lưu sessionStorage (tối đa 3); chỉ slug sản phẩm được gửi khi mở liên kết chia sẻ. Admin quản trị có session cookie Supabase, role server và policy DB. Không có analytics bên thứ ba hay tracking cá nhân trong MVP.

### Quản lý danh mục

Tại `/admin`, chọn Sản phẩm hoặc Bài viết để chuyển nhóm nội dung không tải lại trang. Dùng ô tìm kiếm không phân biệt dấu tiếng Việt và bộ lọc để xử lý bản nháp, nội dung chưa có nguồn, link affiliate hoặc ảnh thật. Các thống kê là số mục hiện có, không phải lượt xem hoặc doanh thu. Thay đổi trạng thái từ phiên cũ sẽ bị từ chối để tránh ghi đè phiên bản mới.

### Chia sẻ bảng so sánh

Chọn 2–3 mục tại danh mục hoặc danh sách đã lưu, mở bảng so sánh và sao chép/chia sẻ liên kết. Liên kết chỉ chứa slug các sản phẩm công khai. Nếu một sản phẩm không còn xuất bản, bảng hiển thị cảnh báo và không làm thay đổi danh sách đã lưu ở thiết bị nhận.

Khi tạo nội dung, slug tự gợi ý theo tên/tiêu đề tiếng Việt và vẫn có thể chỉnh trước khi lưu. Trong bài viết, tìm và chọn sản phẩm liên quan từ danh sách, dùng nút lên/xuống để đổi thứ tự mục; không cần chỉnh JSON hoặc nhớ slug.

### Gợi ý bộ phụ kiện

Trang `/goi-y` có ba hồ sơ nhu cầu: tại nhà, làm việc di động, họp online. Mỗi nhóm có mục đích, lựa chọn thay thế từ danh mục đã xuất bản, kiểm tra tương thích và tùy chọn bỏ qua. Lưu các món được chọn vào danh sách cục bộ tối đa 30, không cần tài khoản và không thực hiện mua hàng.

### An toàn phát hành

Cookie quản trị chỉ dùng phía server (HttpOnly, SameSite=Lax, Secure trên HTTPS/Vercel). Tuyến quản trị không cache và noindex; proxy làm mới JWT theo [hướng dẫn SSR của Supabase](https://supabase.com/docs/guides/auth/server-side/creating-a-client), còn mọi thao tác đặc quyền vẫn xác thực user và quyền trong DB. Site có header chống nhúng iframe, MIME sniffing và giới hạn các quyền trình duyệt không dùng. Indexing chỉ có hiệu lực khi bật cờ, kết nối Supabase và cấu hình origin HTTPS hợp lệ; demo luôn noindex.

### Xem trước trước khi xuất bản

Lưu nội dung dưới dạng bản nháp, tại danh sách quản trị chọn **Xem trước** hoặc mở bản đã lưu từ trình chỉnh sửa. Trang xem trước dùng cùng thành phần giao diện với trang công khai, nhưng yêu cầu quyền admin, không được index/cache và tắt nút mua/lưu của khách. Không làm thay đổi trạng thái xuất bản.

### Xuất dữ liệu và checklist phát hành

Trong admin, chọn **Tải dữ liệu JSON** để sao lưu các hàng sản phẩm/bài viết kể cả bản nháp. Tệp không chứa tài khoản, mật khẩu hoặc file ảnh Storage; không phải backup hoàn chỉnh hay snapshot giao dịch. Chỉ quản trị viên được tải. Xem [hướng dẫn deploy, UAT và checklist thương mại hóa tiếng Việt](docs/launch-checklist-vi.md) trước khi đưa Pickora lên chạy.
