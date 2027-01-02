# Nhật ký cập nhật KittyBooth

Mỗi khi phát hành bản mới cho người dùng, thêm một mục `## vX.Y.Z (YYYY-MM-DD)` ở đầu file này với các gạch đầu dòng tiếng Việt ngắn gọn.

## v0.4.0 (2027-01-03) — Hiệu ứng khuôn mặt & Phụ kiện 3D AR
- Thêm 10 Hiệu ứng biến hóa khuôn mặt WebGL hài hước & dễ thương (Miệng bự, Mặt tí hon, Mặt méo sóng, Mắt cá 0.5x, Mắt to Chibi, Má bánh bao, V-line, Mếu dễ thương...) kèm hình minh họa trực quan và thanh chỉnh cường độ.
- Thêm bộ 23 Phụ kiện 3D & Lưới mặt AR xoay tự nhiên theo đầu có che tóc chân thực (5 nón kết thiết kế Hàn Quốc, 7 mẫu kính, 2 khăn len mùa đông che cằm, khăn Babushka, Bandana Paisley, tai mèo, tai thỏ, vương miện, kẹp tóc, băng cá nhân mũi, má hồng Douyin, râu mèo), phối song song tối đa 4 vùng.
- Hoạt động mượt mà ở cả Chụp trực tiếp (chống rung 60fps, lưu ảnh gốc không phá ảnh, hiện ngay hiệu ứng trên dải chụp) và Chỉnh sửa không phá ảnh gốc cho từng ô hoặc áp hàng loạt toàn bộ dải ảnh, xuất đủ ảnh HD, Story 9:16 và bản in 4×6.
- Nâng cấp thanh công cụ chụp Mobile dạng thu gọn/mở rộng có nhãn chữ, tách nút Hiệu ứng & Phụ kiện trên PC và thêm chuyển tab trượt mượt bằng Motion.
- Thêm 2 mục quản lý Hiệu ứng mặt & Phụ kiện 3D trong trang quản trị `/admin` hỗ trợ tải tệp `.glb`/`.png`, xem trước 3 góc quay và tùy chỉnh thông số trực tiếp.

## v0.3.1 (2026-12-28) — Chuyển động mượt mà
- Nâng cấp chuyển tab, hộp thoại, bảng kéo và phản hồi khi bấm nút.
- Thẻ ảnh nổi nhẹ khi rê chuột, giữ nguyên tỷ lệ ảnh và không cắt góc.
- Hero có chuyển động nhả ảnh và ánh sáng nhẹ; tạm dừng hiệu ứng ngoài màn hình.
- Giữ ổn định chiều cao popup chọn khung khi tìm kiếm, tải hoặc không có kết quả.
- Sửa viền focus thanh nhiệt độ đèn trợ sáng, giữ chiều Ấm → Trắng → Lạnh.

## v0.3.0 (2026-12-27) — Hộp kỷ niệm & Cộng đồng
- Thêm Hộp kỷ niệm tương tác kéo, ghim, chọn ảnh riêng và đổi nền; lưới ảnh masonry giữ đúng tỷ lệ.
- Tạo video kỷ niệm dọc 9:16 từ 1–30 ảnh, chuyển trang scrapbook mượt và lưu video trên thiết bị.
- Chia sẻ ảnh lên Cộng đồng theo tùy chọn ẩn danh, kiểm duyệt trước công khai, thả tim và báo cáo.
- Chọn nguồn camera ngoài, hỗ trợ kết nối lại và thoát khi nguồn không phản hồi; giao diện PC/mobile gọn hơn.
- In khổ 4×6 cho mọi khung; chọn một hoặc hai dải dọc và in qua trình duyệt.
- Skeleton từng ảnh khi tải, giữ ổn định bố cục và cải thiện mở Studio.

## v0.2.0 (2026-12-23) — Mây trôi mượt, mèo nhõng nhẽo & Tự động cập nhật
- Thêm cuộn mượt Lenis và dấu chân mèo pastel tự chạy theo nhịp cuộn trang.
- Nâng cấp mây mờ trôi sinh động, sao lấp lánh và bé mèo tương tác biết nhõng nhẽo khi rê chuột hoặc chạm.
- Thêm hệ thống tự động báo bản cập nhật mới kèm thông tin Git và lịch sử thay đổi.
- Sửa lỗi tải khung ảnh trên điện thoại, nâng cấp bottom sheet 2 nấc kéo mở rộng và khôi phục âm thanh sau khi đổi tab iOS Safari.
- Nâng cấp kéo đổi vị trí ảnh trên điện thoại, menu 3 chấm gọn mắt và biểu tượng vẽ tay lớn hơn khi rê chuột.

## v0.1.0 (2026-12-23) — Ra mắt KittyBooth
- Đóng gói 33 phông chữ tiếng Việt chạy cục bộ không phụ thuộc mạng ngoài.
- Mở tính năng đóng góp khung cộng đồng, tải khung PNG riêng tư và gợi ý tạo dáng ảnh thật.
- Hoàn thiện buồng chụp máy tính & điện thoại, bộ lọc Hàn Quốc WebGL, xuất ảnh HD 2×, Story 9:16 và mã QR 24 giờ.
