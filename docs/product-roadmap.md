# Pickora Product Roadmap
Mục tiêu: giúp người dùng mua đúng theo nhu cầu, đưa traffic đến đối tác bằng liên kết có công bố. Không xây giỏ hàng/checkout, không tạo review giả.

## Tham khảo
- [RTINGS: quy trình kiểm thử và so sánh](https://www.rtings.com/router/learn/how-we-test): so sánh nhất quán theo tiêu chí; chỉ tuyên bố kết quả test khi đã làm thực tế.
- [RTINGS: affiliate và tính độc lập](https://www.rtings.com/company/how-we-make-money): tách lợi ích thương mại với đề xuất.
- [Google: review hữu ích](https://developers.google.com/search/docs/specialty/ecommerce/write-high-quality-reviews): thông tin gốc, bằng chứng, ưu nhược điểm và lý do lựa chọn.
- [Google: affiliate content](https://developers.google.com/search/docs/essentials/spam-policies): tránh nội dung mỏng sao chép nhà bán.
- [Shopee Affiliate](https://affiliate.shopee.vn/): đăng ký, tạo liên kết chính thức và theo dõi hoa hồng thực tế.

## Priority
P0: MVP public/reader flow, demo noindex, admin CRUD role-based, affiliate link validation, no real-price or rating claims, data migration, responsive/test.
P1: Dữ liệu mẫu model thật đã xác minh, nguồn, ngày kiểm tra, giá tham khảo có thời điểm, hình ảnh quyền sử dụng; upload Supabase Storage, bộ lọc ngân sách, saved shortlist, analytics phi cá nhân và đo click thực.
P2: Tìm kiếm Postgres khi danh mục lớn, tối ưu hình ảnh, liên hệ và feedback; trang topic/SEO dài hạn. Chỉ thêm dịch vụ mới khi đo lường có nhu cầu.

## Chỉ số
Visit → product view → outbound affiliate click → valid order (Shopee dashboard) → commission confirmed. Không giả lập số liệu. Ưu tiên chất lượng nội dung và tỷ lệ người tìm được lựa chọn trước tăng số lượng bài.
