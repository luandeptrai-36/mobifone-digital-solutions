# API Xác thực — `/api/auth.php`

Backend xác thực bằng **PHP + MySQL**, thay cho tài khoản hardcode trong frontend.
Mật khẩu chỉ tồn tại dưới dạng **bcrypt** trong bảng `users` của MySQL — source code
không chứa email/mật khẩu/hash nào của tài khoản admin (an toàn khi công khai repo),
nên sau khi build, người dùng không thể đọc được tài khoản admin từ DevTools.

## Cách hoạt động

```
Trình duyệt                        Máy chủ PHP + MySQL
-----------                        -------------------
POST /api/auth.php  ──────────►    Kiểm tra email + password_verify(bcrypt)
{ action: "login", ... }            │ sai   → 401 "Sai email hoặc mật khẩu"
                                   │ đúng  → tạo session (cookie HttpOnly)
Cookie MOBIFONE_SESS  ◄─────────   └─ trả về { ok: true, user: {...} }

POST /api/auth.php { action: "me" }  → xác minh session còn hợp lệ
POST /api/auth.php { action: "logout" } → huỷ session trên server
POST /api/auth.php { action: "register", ... } → tạo tài khoản customer mới
```

- Cookie session có `HttpOnly` (JS không đọc được), `SameSite=Lax`, tự bật `Secure` khi HTTPS.
- Chống dò mật khẩu: tối đa **10 lần sai liên tiếp trong 10 phút** cho mỗi IP (HTTP 429).
- Đăng ký mới luôn có `role = customer` — không thể tự tạo tài khoản admin.
- Tài khoản admin được tạo riêng tư bằng `database/setup_admin.php` (xem dưới).

## Chạy local (dev)

1. **Import database** vào phpMyAdmin: file `database/mobifone_enterprise.sql`
   (xem `database/HUONG_DAN_PHPMYADMIN.md`). MySQL phải đang chạy.

2. **Tạo tài khoản admin** (chạy 1 lần, từ thư mục `database/`):

   ```bash
   php setup_admin.php admin@mobifone.vn 'mật khẩu của bạn'
   ```

   Mật khẩu chỉ được hash bcrypt và ghi vào MySQL — không lưu trong source.
   (Muốn có tài khoản khách hàng demo: `php setup_admin.php khachhang@mobifone.vn 'mật khẩu' customer`)

3. **Chạy PHP server** từ thư mục gốc dự án (một cửa sổ terminal riêng):

   ```bash
   php -S 127.0.0.1:8080
   ```

   (Hoặc dùng XAMPP/Laragon: đặt `PHP_API_TARGET` trỏ tới vhost Apache của bạn,
   ví dụ `PHP_API_TARGET=http://mobifone.test npm run dev`.)

4. **Chạy Vite dev server** (cửa sổ terminal khác):

   ```bash
   npm install   # lần đầu
   npm run dev
   ```

   Vite đã được cấu hình proxy `/api/*` → `http://127.0.0.1:8080`
   (đổi đích qua biến môi trường `PHP_API_TARGET` nếu cần).

5. Đăng nhập bằng tài khoản vừa tạo ở bước 2.

## Đăng lên production (publish)

Yêu cầu: host hỗ trợ **PHP 7.4+** và **MySQL** (shared hosting thông thường đều có).

1. Build frontend: `npm run build` → thư mục `dist/`.
2. Upload lên host với cấu trúc same-origin (ví dụ vào `public_html/`):
   - toàn bộ nội dung `dist/` (index.html, assets/...)
   - thư mục `api/` (chứa `auth.php`)
   - thư mục `database/` (chứa `config.php` — **chỉnh DB_USER/DB_PASS thành tài khoản DB thật của host, không dùng root/để trống**)
3. Import `database/mobifone_enterprise.sql` vào MySQL của host qua phpMyAdmin.
4. Tạo tài khoản admin trên host (qua SSH hoặc terminal của host):

   ```bash
   cd database && php setup_admin.php admin@mobifone.vn 'mật khẩu của bạn'
   ```

5. Bật HTTPS — cookie session sẽ tự động có cờ `Secure`.

Frontend gọi `/api/auth.php` cùng origin nên không cần cấu hình CORS.
Nếu frontend nằm trên Netlify còn API nằm trên AWS, xem `netlify.toml`
(proxy `/api/*` → máy chủ AWS).

## Đổi mật khẩu admin

Mật khẩu không lưu ở bất kỳ file nào — chỉ là hash bcrypt trong DB. Cách nhanh nhất:

```bash
cd database && php setup_admin.php admin@mobifone.vn 'mật khẩu mới'
```

(Script tự cập nhật nếu email đã tồn tại — không tạo trùng.)

> **Khuyến nghị:** nếu sản phẩm đưa lên môi trường thật, hãy dùng mật khẩu dài
> và riêng biệt — hash bcrypt trong DB an toàn trước việc đọc trộm, nhưng một
> mật khẩu dễ đoán vẫn có thể bị dò bằng từ điển.
