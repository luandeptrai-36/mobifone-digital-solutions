# Hướng dẫn Cài đặt & Import Cơ sở dữ liệu trên phpMyAdmin (XAMPP / Laragon / WAMP)

Khi bạn tải mã nguồn (Download Source Code) của dự án về máy, toàn bộ cấu trúc Cơ sở dữ liệu MySQL/MariaDB và dữ liệu mẫu của **Cổng Giải pháp Số Doanh nghiệp MobiFone** đã được đóng gói sẵn trong thư mục `database/`.

---

## 1. Các file trong thư mục `database/`

| Tên file | Mô tả |
| :--- | :--- |
| **`database/mobifone_enterprise.sql`** | File SQL Dump chuẩn **phpMyAdmin**. Tự động khởi tạo database `mobifone_enterprise`, 7 bảng dữ liệu có ràng buộc khóa ngoại (Foreign Keys), 2 Views tra cứu nhanh và toàn bộ dữ liệu mẫu. |
| **`database/config.php`** | Cấu hình kết nối PDO tới MySQL (`host: 127.0.0.1`, `port: 3306`, `dbname: mobifone_enterprise`, `user: root`, `password: ""`). |
| **`database/api.php`** | API PHP thuần giúp đọc/ghi trực tiếp dữ liệu Sản phẩm, Hồ sơ đăng ký tư vấn & dùng thử 7 ngày, và Nhật ký kiểm toán (Audit Logs) vào MySQL. |
| **`api/auth.php`** | API Xác thực (đăng nhập/đăng ký/session) — kiểm tra mật khẩu bcrypt phía máy chủ, thay cho tài khoản hardcode ở frontend. Xem hướng dẫn chi tiết trong `api/README.md`. |
| **`database/setup_admin.php`** | Script CLI tạo/cập nhật tài khoản admin (hoặc customer) sau khi Import. File SQL công khai **không seed sẵn tài khoản nào** để không lộ hash mật khẩu — chạy `php setup_admin.php <email> '<mật khẩu>'` một lần sau khi Import. |

---

## 2. Cách Import vào phpMyAdmin chỉ trong 3 bước

1. **Khởi động MySQL & Apache**:
   - Mở **XAMPP Control Panel** (hoặc **Laragon** / **WAMP**) và nhấn **Start** tại 2 mục **Apache** và **MySQL**.
2. **Mở phpMyAdmin**:
   - Truy cập địa chỉ: [http://localhost/phpmyadmin](http://localhost/phpmyadmin) trên trình duyệt.
3. **Import file `.sql`**:
   - Nhấn vào tab **Import** (*Nhập*) trên thanh công cụ phía trên cùng (không cần tạo database thủ công trước vì trong file `.sql` đã có sẵn lệnh `CREATE DATABASE IF NOT EXISTS mobifone_enterprise`).
   - Nhấn **Choose File** (*Chọn tệp*) và chọn file **`database/mobifone_enterprise.sql`** trong thư mục mã nguồn vừa tải về.
   - Kéo xuống cuối trang và nhấn nút **Import** (*Thực hiện* / *Go*).

Ngay sau khi Import thành công, bạn sẽ thấy cơ sở dữ liệu **`mobifone_enterprise`** xuất hiện ở cột bên trái của phpMyAdmin với đầy đủ 7 bảng:
- `categories` (4 trụ cột giải pháp: Cloud, AI, Văn phòng số, An toàn bảo mật)
- `users` (Tài khoản Admin Hội đồng thẩm định & Khách hàng doanh nghiệp)
- `products` (Danh mục 12 giải pháp thương mại & các hồ sơ chờ phê duyệt)
- `product_features` (Danh sách tính năng chi tiết của từng giải pháp)
- `product_specs` (Thông số kỹ thuật SLA, hạ tầng của từng giải pháp)
- `consultation_inquiries` (Danh sách phiếu đăng ký tư vấn & dùng thử 7 ngày)
- `inquiry_products` (Bảng liên kết N-N giữa phiếu đăng ký tư vấn và các giải pháp đã chọn)
- `audit_logs` (Nhật ký kiểm toán phê duyệt có chữ ký băm SHA-256)

---

## 3. Tải file `.SQL` trực tiếp từ Giao diện Web (Bao gồm dữ liệu mới phát sinh)

Ngoài file `database/mobifone_enterprise.sql` có sẵn trong source code:
- Khi bạn thêm mới phiếu đăng ký tư vấn hoặc phê duyệt sản phẩm trên giao diện Web, bạn có thể vào **Cổng Quản trị (Admin Portal)** và nhấn nút **"Tải SQL (phpMyAdmin)"** để tải về file `mobifone_enterprise.sql` mới nhất chứa toàn bộ dữ liệu vừa thao tác.
