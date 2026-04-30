# Báo Cáo Tổng Hợp Dự Án: Web Xem Phim (NOVACINE)

Dưới đây là bản tổng hợp thông tin dự án hiện tại sau khi đã dọn dẹp các file/thư mục không cần thiết, lỗi hoặc trùng lặp.

## 1. Dọn Dẹp Các File/Thư Mục Thừa
Để tối ưu dung lượng và tránh nhầm lẫn, các thư mục và file sau đã được xóa khỏi hệ thống:
- 🗑️ **`CINEME-main`**: Thư mục trùng lặp/dự án cũ.
- 🗑️ **`novacine-video-studio`**: Thư mục trống, không chứa dữ liệu.
- 🗑️ **`stich`**: Chứa tài liệu không liên quan đến Web Xem Phim.
- 🗑️ **Các file mặc định Vite không sử dụng**: `App.css`, `react.svg`, `vite.svg` (đã loại bỏ từ trước).

## 2. Cấu Trúc Dự Án Hiện Tại
Dự án được chia thành 2 phần chính hoạt động độc lập (Frontend và Backend) theo mô hình **MERN Stack**:

### 📁 BACKEND (Node.js + Express)
Đảm nhiệm xử lý logic, API, kết nối Cơ sở dữ liệu và xử lý tác vụ ngầm.
- **`server.js`**: File khởi chạy server chính.
- **`src/models/`**: Các Schema (MongoDB) như User, Movie, Booking, Showtime, Comment, v.v.
- **`src/routes/`**: Các endpoint API cho xác thực (`auth`), phim (`movies`), đặt vé (`bookings`), bình luận (`comments`), suất chiếu (`showtimes`), v.v.
- **`src/middleware/`**: Xác thực người dùng bằng JWT, kiểm tra quyền Admin, xử lý lỗi.
- **`data/` & `seed.js`**: Script và dữ liệu dùng để khởi tạo thông tin mẫu (seeding) vào DB.

### 📁 FRONTEND (React + Vite)
Đảm nhiệm giao diện hiển thị, tương tác với người dùng.
- **`src/pages/`**: Các trang chính gồm Home (Trang chủ), MovieDetails (Chi tiết phim), BookingPage (Đặt vé), Dashboard, Auth (Đăng nhập/Đăng ký), Search...
- **`src/components/`**: Các thành phần tái sử dụng như MovieCard, CommentSection, Navbar, Footer...
- **`src/redux/`**: Quản lý State toàn cục bằng Redux Toolkit.
- **`src/contexts/`**: Quản lý Theme (Dark/Light mode), Đa ngôn ngữ (LanguageContext).
- **`src/api/`**: Cấu hình Axios (`apiClient.js`) gọi API tới Backend.

### 📁 TÀI LIỆU VÀ CẤU HÌNH KHÁC
- **`docker-compose.yml`**: Hỗ trợ chạy toàn bộ dự án qua Docker (Backend, Frontend, MongoDB).
- **`start_servers.bat`**: Script chạy nhanh trên Windows.
- **`PROJECT_DOCUMENTATION.md`**: Tài liệu thiết kế hệ thống chuyên sâu (chứa sơ đồ kiến trúc và chi tiết từng file).

## 3. Công Nghệ Sử Dụng
- **Frontend**: React 19, Vite, TailwindCSS 4, Redux Toolkit, Framer Motion, Axios.
- **Backend**: Node.js, Express.js, MongoDB (Mongoose), JWT, Bcrypt, Socket.io, RabbitMQ.

## 4. Trạng Thái Hiện Tại
Dự án đã khá hoàn thiện về mặt khung sườn, sở hữu các tính năng cơ bản và nâng cao:
- **Người dùng**: Đăng nhập/đăng ký, xem danh sách phim, chi tiết phim, đặt vé, bình luận, thêm phim vào Watchlist, chế độ Sáng/Tối.
- **Hệ thống**: Quản lý suất chiếu, phòng chiếu, API cấu trúc tốt, sẵn sàng cho real-time bằng Socket.io.
- Sạch sẽ, không còn file rác. Bạn hoàn toàn có thể chạy file `start_servers.bat` (hoặc qua Docker) để tiếp tục phát triển!
