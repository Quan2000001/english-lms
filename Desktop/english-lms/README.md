# EnglishHub LMS – MVP

Nền tảng tự học tiếng Anh dành cho học sinh THCS/THPT, giao diện song ngữ định hướng LMS.

## 1. Yêu cầu
- Node.js 20 trở lên (khuyến nghị)
- npm

## 2. Cài đặt và chạy local

```bash
npm install
npm run dev
```

Mở URL Vite hiển thị trong terminal, thường là http://localhost:5173.

## 3. Tài khoản demo

Màn hình đăng nhập có 2 vai trò:
- Học sinh: chọn tab "Học sinh", email mẫu `minhanh@student.demo`
- Quản trị viên: chọn tab "Quản trị viên", email mẫu `admin@englishhub.demo`
- Mật khẩu demo: `123456`

Bản MVP hiện chỉ mô phỏng đăng nhập phía trình duyệt. Không dùng mật khẩu thật hoặc dữ liệu học sinh thật.

## 4. Chức năng đã có trong MVP

### Học sinh
- Dashboard tổng quan, tiến độ và hoạt động học.
- Danh sách khóa học, lọc theo khối lớp.
- Chi tiết khóa học và danh sách bài học.
- Trang học bài với các tab bài học, từ vựng và luyện nói (UI demo).
- Danh sách bài tập.
- Quiz trắc nghiệm có chấm điểm và giải thích đáp án.
- Báo cáo tiến độ và lịch học mẫu.
- Lưu một số trạng thái vào LocalStorage.

### Quản trị viên
- Dashboard thống kê mẫu.
- Danh sách học sinh, tìm kiếm và thêm học sinh (LocalStorage).
- Danh sách khóa học và tạo khóa học demo.
- Module quản lý nội dung ở dạng giao diện khung.
- Báo cáo và cài đặt mẫu.

## 5. Build

```bash
npm run build
npm run preview
```

Thư mục deploy được tạo ra là `dist`.

## 6. Deploy Cloudflare Pages

1. Đưa source code lên GitHub.
2. Cloudflare Dashboard → Workers & Pages → Create application → Pages.
3. Kết nối repository.
4. Build settings:
   - Framework preset: Vite
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Root directory: `/`
5. Deploy.

## 7. Giới hạn và bước cần làm trước khi public

Đây là frontend MVP để duyệt giao diện và luồng học tập. Chưa có backend thật:
- Không có xác thực máy chủ, phân quyền bảo mật hoặc reset password.
- Vai trò đăng nhập được mô phỏng bằng LocalStorage.
- Dữ liệu học sinh, khóa học, bài tập đang là dữ liệu mẫu.
- Ghi âm Speaking chưa được kết nối API ghi âm.
- Video/audio thật và upload tài liệu chưa được cấu hình.
- Không có đồng bộ tiến độ giữa các thiết bị.

### Kiến trúc production khuyến nghị
- Cloudflare Pages: frontend.
- Cloudflare Workers: API backend.
- Cloudflare D1: users, courses, lessons, enrollments, quiz attempts, progress.
- Cloudflare R2: audio, video, PDF và tài liệu.
- Authentication: session/token được xác thực phía server; mật khẩu cần hash an toàn.
- Phân quyền: student/admin kiểm tra ở backend cho mọi API, không dựa vào role lưu trong LocalStorage.

## 8. Cấu trúc

```text
src/
  App.jsx          # Routing, layout, student/admin pages
  data.js          # Seed data cho MVP
  main.jsx         # React entry
  styles.css       # Responsive UI
```

Để MVP dễ chạy và dễ bàn giao, các màn hình được gom vào App.jsx. Khi phát triển tiếp, nên tách mỗi page/component thành file riêng theo cấu trúc module đã thống nhất.
