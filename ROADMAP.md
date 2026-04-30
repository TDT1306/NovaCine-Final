# 🗺️ Lộ trình Phát triển Dự án (Roadmap) - NOVACINE

Dưới đây là kế hoạch phát triển tiếp theo để nâng cấp dự án từ bản hiện tại lên một hệ thống xem phim và đặt vé chuyên nghiệp.

## 🚀 Giai đoạn 1: Hoàn thiện & Ổn định (Hiện tại - 2 tuần)
*   **Xác thực nâng cao:** 
    *   Thêm tính năng "Quên mật khẩu" qua Email (Nodemailer).
    *   Tích hợp đăng nhập bằng Google/Facebook (Firebase Auth hoặc Passport.js).
*   **Trình phát Video (Video Player):** 
    *   Tích hợp trình phát video tùy chỉnh (HLS support) với tính năng lưu lại vị trí đang xem.
    *   Hỗ trợ đa chất lượng (720p, 1080p).
*   **Tối ưu SEO & Performance:** 
    *   Tối ưu hóa hình ảnh (WebP) và lazy loading.
    *   Thiết lập các thẻ Meta tag cho từng trang phim.

## 💅 Giai đoạn 2: Trải nghiệm Người dùng (UX/UI) (Tuần 3 - Tuần 5)
*   **Hệ thống Recommendation:** 
    *   Gợi ý phim dựa trên lịch sử xem của người dùng.
    *   Hiển thị phim "Có thể bạn cũng thích" ở trang chi tiết.
*   **Tương tác Real-time:** 
    *   Thông báo đẩy (Push Notifications) khi có phim mới hoặc khuyến mãi vé.
    *   Cập nhật trạng thái ghế ngồi theo thời gian thực (Socket.io) khi có người khác đang chọn.
*   **Tìm kiếm thông minh:** 
    *   Tích hợp Search gợi ý (Autocomplete).
    *   Bộ lọc nâng cao theo năm, quốc gia, đánh giá.

## 🛡️ Giai đoạn 3: Quản trị & Mở rộng (Tuần 6 - Tuần 8)
*   **[X] Bảng điều khiển Admin (CMS):** 
    *   [X] Dashboard thống kê doanh thu, số lượng người dùng bằng biểu đồ (Chart.js).
    *   [X] Trình quản lý nội dung phim kéo thả.
*   **[X] Thanh toán trực tuyến:** 
    *   [X] Tích hợp cổng thanh toán (Momo, VNPay hoặc Stripe).
    *   [X] Xuất hóa đơn điện tử/QR Code vé qua Email.
*   **Mobile App (Optional):** 
    *   Xây dựng phiên bản Mobile bằng React Native sử dụng chung Backend API.

---
*Lộ trình này sẽ được cập nhật liên tục dựa trên tiến độ thực tế.*
