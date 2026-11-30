# MobiFone Digital Solutions — Cổng Giải pháp Số Doanh nghiệp

Website giới thiệu, tư vấn và tiếp nhận đăng ký dùng thử các giải pháp số doanh nghiệp
(Điện toán đám mây, Văn phòng số, Trợ lý AI thoại, An ninh mạng) của MobiFone.

- **Bản demo đang chạy:** <https://mbf-ds.netlify.app>
- **Máy chủ backend (AWS EC2):** <http://16.178.128.185>

## Tính năng chính

- Trang chủ, danh mục sản phẩm, bảng giá, công cụ tư vấn giải pháp, tìm kiếm thông minh — **song ngữ Việt / Anh**.
- Hệ thống tài khoản: đăng ký / đăng nhập (mật khẩu băm **bcrypt**, session HttpOnly).
- **Đăng nhập bằng Google 2 bước**: chọn tài khoản Google → nhập mã **OTP gửi về email** → mới tạo phiên đăng nhập.
- **Quên mật khẩu** bằng OTP qua email (mã dùng 1 lần, hiệu lực 10 phút, giới hạn tốc độ).
- Phân quyền **admin / customer**; chống dò mật khẩu brute-force phía server.
- SEO: `robots.txt`, `sitemap.xml`, Google Search Console.
- **CI/CD**: đẩy code lên GitHub là tự động build + deploy lên cả AWS EC2 lẫn Netlify.

## Công nghệ

| Thành phần | Công nghệ |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4 |
| Backend | PHP 8 + PDO (prepared statements, chống SQL injection) |
| Cơ sở dữ liệu | MariaDB / MySQL |
| Xác thực ngoài | Google Identity Services, OTP qua SMTP (Gmail App Password) |
| Hạ tầng | Amazon EC2 (Ubuntu + Apache), Netlify (HTTPS + proxy `/api`) |
| Tự động hóa | GitHub Actions, Docker / Docker Compose, cron backup |

## Cấu trúc thư mục

```
├── src/                  # Mã nguồn React (views, components, services, ...)
├── api/                  # Backend PHP — xem thêm api/README.md
│   └── auth.php          # Mọi API xác thực (login/register/Google/OTP/...)
├── database/
│   ├── mobifone_enterprise.sql   # Schema + 16 sản phẩm mẫu (import là chạy được)
│   ├── config.php        # Kết nối DB + SMTP (đọc biến môi trường)
│   ├── setup_admin.php   # Tạo tài khoản admin/customer từ dòng lệnh
│   └── HUONG_DAN_PHPMYADMIN.md  # Hướng dẫn import database chi tiết
├── Dockerfile            # Image Apache + PHP 8.2 + web
├── docker-compose.yml    # Chạy trọn bộ web + DB bằng 1 lệnh
├── netlify.toml          # Cấu hình deploy Netlify + proxy /api về EC2
└── .github/workflows/    # Pipeline CI/CD (deploy EC2 + Netlify)
```

---

## Hướng dẫn cho người mới

### Cách 1 — Chạy bằng Docker (dễ nhất, chỉ cần cài Docker)

> Yêu cầu: [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows/Mac)
> hoặc Docker Engine + Docker Compose (Linux). Chưa cài Node, PHP, MySQL cũng được.

```bash
# 1. Tải mã nguồn (hoặc bấm Code → Download ZIP trên GitHub rồi giải nén)
git clone <địa-chỉ-repo>
cd mobifone-digital-solutions-main

# 2. Build frontend
npm install
npm run build

# 3. Chạy trọn bộ web + database (lần đầu tự import dữ liệu mẫu)
docker compose up -d --build
```

Xong, mở trình duyệt: **<http://localhost:8080>**

- Database MariaDB chạy trong container riêng, dữ liệu lưu ở volume `db_data`
  (tắt máy bật lại vẫn còn; muốn xóa sạch: `docker compose down -v`).
- Muốn xem log: `docker compose logs -f`. Muốn dừng: `docker compose down`.

### Cách 2 — Chạy thủ công (XAMPP, không cần Docker)

> Yêu cầu: [Node.js 18+](https://nodejs.org/), [XAMPP](https://www.apachefriends.org/)
> (gồm PHP 8 + MariaDB + phpMyAdmin).

**Bước 1 — Khởi động MySQL**
Mở XAMPP Control Panel → Start **MySQL**.

**Bước 2 — Import database**
Vào <http://localhost/phpmyadmin> → tab **Import** → chọn file
`database/mobifone_enterprise.sql` → **Import**.
(Hướng dẫn chi tiết: `database/HUONG_DAN_PHPMYADMIN.md`)

**Bước 3 — Chạy backend PHP** (từ thư mục gốc của dự án):

```bash
php -S 127.0.0.1:8090
```

> Dùng cổng **8090** thay vì 8080 vì 8080 hay bị chiếm bởi phần mềm khác
> (ví dụ service của MiniTool ShadowMaker). Muốn cổng khác: đặt biến
> `PHP_API_TARGET` khi chạy `npm run dev` (xem `vite.config.ts`).

> **Yêu cầu Redis**: login/OTP đọc bộ đếm giới hạn từ Redis tại
> `127.0.0.1:6379`. Không có Redis thì đăng nhập/OTP trả lỗi 500.
> - **WSL2**: `wsl.exe -u root -e apt-get install -y redis-server` rồi
>   `wsl.exe -e redis-server --daemonize yes` (Windows forward sẵn
>   `localhost:6379` vào WSL).
> - **Linux**: `sudo apt-get install -y redis-server` (service tự bật).

**Bước 4 — Chạy frontend** (mở terminal thứ 2):

```bash
npm install
npm run dev
```

Mở **<http://localhost:3000>**. (Vite tự chuyển các gọi `/api/*` sang `127.0.0.1:8090`.)

**Bước 5 — Tạo tài khoản admin** (chạy 1 lần, từ thư mục `database/`):

```bash
php setup_admin.php admin@example.com 'MậtKhẩuCủaBạn'            # tài khoản ADMIN
php setup_admin.php khachhang@mobifone.vn 'MậtKhẩuDemo' customer # tài khoản CUSTOMER
```

Mật khẩu được băm bcrypt và ghi thẳng vào MySQL — không lưu trong mã nguồn.

### Đăng nhập bằng Google & OTP email

Nút "Đăng nhập bằng Google" và OTP email **đã cấu hình sẵn** trong repo.
Nếu muốn dùng Google Client ID / tài khoản Gmail của riêng bạn:

1. Tạo **OAuth Client ID** (loại Web application) tại
   [Google Cloud Console](https://console.cloud.google.com/apis/credentials),
   Authorized JavaScript origins thêm `http://localhost:3000`.
2. Thay Client ID ở **2 chỗ**: `src/services/auth.ts` (hằng `GOOGLE_CLIENT_ID`)
   và `api/auth.php` (hằng `GOOGLE_CLIENT_ID`) — hai giá trị phải giống nhau.
3. Bật **2-Step Verification** cho tài khoản Gmail, rồi tạo
   [App Password](https://myaccount.google.com/apppasswords) (16 ký tự).
4. Khi chạy backend, khai báo biến môi trường:

```bash
# Linux/Mac
SMTP_USER=example@gmail.com SMTP_PASS='xxxxxxxxxxxxxxxx' php -S 127.0.0.1:8090

# Windows (PowerShell)
$env:SMTP_USER='example@gmail.com'; $env:SMTP_PASS='xxxxxxxxxxxxxxxx'; php -S 127.0.0.1:8090
```

> Không có SMTP thì web vẫn chạy bình thường — chỉ có OTP email là chưa gửi được.

### Biến môi trường backend (`database/config.php` đọc qua `getenv`)

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `DB_HOST` | `127.0.0.1` | Máy chủ MySQL/MariaDB |
| `DB_PORT` | `3306` | Cổng MySQL |
| `DB_NAME` | `mobifone_enterprise` | Tên database |
| `DB_USER` / `DB_PASS` | `root` / *(rỗng)* | Tài khoản DB (mặc định theo XAMPP) |
| `SMTP_HOST` / `SMTP_PORT` | `smtp.gmail.com` / `587` | Máy chủ gửi mail |
| `SMTP_USER` / `SMTP_PASS` | *(rỗng)* | Gmail + App Password để gửi OTP |
| `REDIS_HOST` / `REDIS_PORT` | `127.0.0.1` / `6379` | Redis lưu hash OTP + bộ đếm giới hạn |

Khi chạy bằng Docker Compose, các biến này đã được đặt sẵn trong `docker-compose.yml`
(web trỏ sang container `db` và container `redis`).

> **Redis** (`api/redis_client.php`) lưu hash OTP (quên mật khẩu, xác nhận đăng nhập
> Google 2 bước) và các bộ đếm giới hạn tốc độ (gửi OTP 3 lần/giờ, nhập sai OTP 5 lần,
> đăng nhập sai 10 lần/10 phút, form tư vấn 5 lần/10 phút). Key tự hết hạn theo TTL
> nên không cần dọn dẹp. Client tự viết theo giao thức RESP — không cần extension
> php-redis. Riêng máy chạy XAMPP muốn test OTP phải tự cài Redis (hoặc dùng Docker
> Compose); không có Redis thì các tính năng OTP trả lỗi 500.

---

## Kiến trúc triển khai (production)

```
Người dùng ──► Netlify (HTTPS, CDN) ──► /api/* ──► AWS EC2 (Apache + PHP + Redis*)
                                                       │
                                                       ▼ (đường hầm SSH mã hóa)
                                             MariaDB trên máy quản trị nội bộ

* Redis trên EC2: lưu hash OTP + bộ đếm giới hạn (rate limit) — không phụ thuộc đường hầm
```

- Frontend đóng gói tĩnh trên **Netlify**; mọi gọi `/api/*` được proxy (rewrite) về
  **EC2** — giữ same-origin nên cookie session hoạt động không cần CORS (`netlify.toml`).
- Backend + database chạy trên **EC2 Ubuntu**; kết nối DB đi qua đường hầm SSH.
- **Redis** chạy cùng EC2 (chỉ nghe 127.0.0.1): OTP và bộ đếm giới hạn không phụ thuộc
  đường hầm DB — đường hầm đứt thì đăng nhập/đăng ký lỗi, nhưng OTP đã cấp vẫn còn hiệu lực.
- **CI/CD**: mỗi lần `git push`, GitHub Actions tự build và deploy lên cả EC2 lẫn Netlify.
- **Backup**: cron trên EC2 nén mã nguồn hằng ngày, giữ 7 ngày gần nhất.

Chi tiết triển khai backend: xem `api/README.md`.

## Khắc phục sự cố thường gặp

| Hiện tượng | Nguyên nhân & cách xử lý |
|---|---|
| Trang cũ vẫn hiện sau khi cập nhật | Trình duyệt cache — nhấn **Ctrl + Shift + R** |
| API trả lỗi 500 (production) | Đường hầm SSH tới DB bị đứt — mở lại tunnel trên máy quản trị |
| Lỗi 500 khi tự deploy PHP | Thiếu extension `mbstring` (đã xử lý sẵn trong `Dockerfile`) |
| Không nhận được OTP email | Kiểm tra `SMTP_USER`/`SMTP_PASS` (App Password 16 ký tự, thư trong Spam) |
| Đăng nhập Google báo lỗi | Client ID ở `src/services/auth.ts` và `api/auth.php` chưa giống nhau |

## Giấy phép

Mã nguồn phục vụ mục đích học tập — đồ án thực tập tốt nghiệp.
