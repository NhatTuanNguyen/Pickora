# Pickora Product Roadmap
Mục tiêu: giúp người dùng mua đúng theo nhu cầu, đưa traffic đến đối tác bằng liên kết có công bố. Không xây giỏ hàng/checkout, không tạo review giả.

## Tham khảo
- [RTINGS: quy trình kiểm thử và so sánh](https://www.rtings.com/router/learn/how-we-test): so sánh nhất quán theo tiêu chí; chỉ tuyên bố kết quả test khi đã làm thực tế.
- [RTINGS: affiliate và tính độc lập](https://www.rtings.com/company/how-we-make-money): tách lợi ích thương mại với đề xuất.
- [Google: review hữu ích](https://developers.google.com/search/docs/specialty/ecommerce/write-high-quality-reviews): thông tin gốc, bằng chứng, ưu nhược điểm và lý do lựa chọn.
- [Google: affiliate content](https://developers.google.com/search/docs/essentials/spam-policies): tránh nội dung mỏng sao chép nhà bán.
- [Shopee Affiliate](https://affiliate.shopee.vn/): đăng ký, tạo liên kết chính thức và theo dõi hoa hồng thực tế.

## Đã triển khai
- MVP mobile-first, danh mục/tìm kiếm, 9 model có nguồn hãng, 8 hướng dẫn theo chủng loại, 6 bài viết.
- Lưu chọn, bảng so sánh có thông số, link chia sẻ, bộ gợi ý setup tùy nhu cầu.
- Admin quyền server + RLS, tạo/chỉnh/xem trước/ẩn/xuất bản, ảnh Storage, thông số và nguồn, tìm lọc nội dung, xuất JSON.
- CI cơ bản, test browser local, tránh index bản mẫu và các header bảo mật.

## Ưu tiên còn lại (production)
P0: Tạo Supabase riêng và chạy hai migration, cấp admin, deploy Vercel theo quyết định của chủ sở hữu. Kiểm tra UAT trên thiết bị thật, ảnh có quyền, giá/nguồn và link Affiliate chính thức. Xem [checklist phát hành](launch-checklist-vi.md).

P1: Sau khi vận hành, đo lượt click và đơn thực ở dashboard đối tác; cân nhắc analytics tổng hợp không lưu cá nhân khi có nhu cầu rõ. Bổ sung nội dung có giá trị và quy trình kiểm tra lại nguồn; tránh tự phát sinh chi phí.

P2: Tìm kiếm và phân trang DB khi danh mục lớn, các chủ đề chuyên sâu SEO, feedback nếu phát sinh nhu cầu. Không cần microservice/Redis khi chưa có bottleneck đo được.

## Chỉ số
Visit → product view → outbound affiliate click → valid order (Shopee dashboard) → commission confirmed. Không giả lập số liệu. Ưu tiên chất lượng nội dung và tỷ lệ người tìm được lựa chọn trước tăng số lượng bài.
