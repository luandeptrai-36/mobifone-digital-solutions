<?php
/**
 * Cấu hình kết nối Cơ sở dữ liệu MySQL / MariaDB (phpMyAdmin - XAMPP / Laragon / WAMP)
 * Database: mobifone_enterprise
 */

// Cấu hình đọc từ biến môi trường nếu có (Docker / docker-compose),
// không thì dùng mặc định (XAMPP / Laragon / WAMP local).
define('DB_HOST', getenv('DB_HOST') ?: '127.0.0.1');
define('DB_PORT', getenv('DB_PORT') ?: '3306');
define('DB_NAME', getenv('DB_NAME') ?: 'mobifone_enterprise');
define('DB_USER', getenv('DB_USER') ?: 'root');
define('DB_PASS', getenv('DB_PASS') ?: ''); // Mặc định XAMPP/Laragon để trống password cho user root

// --- SMTP gửi mail OTP "Quên mật khẩu" (Gmail App Password) ---
// Trên server thật (EC2), các giá trị này nằm trong bản config.php riêng của
// server (không nằm trong repo). Cách tạo: Gmail -> bật Xác minh 2 bước ->
// Mật khẩu ứng dụng -> tạo 1 cái, dán vào SMTP_PASS (16 ký tự).
define('SMTP_HOST', getenv('SMTP_HOST') ?: 'smtp.gmail.com');
define('SMTP_PORT', getenv('SMTP_PORT') ?: '587');
define('SMTP_USER', getenv('SMTP_USER') ?: ''); // Gmail gửi thư, ví dụ example@gmail.com
define('SMTP_PASS', getenv('SMTP_PASS') ?: ''); // App Password 16 ký tự (KHÔNG phải mật khẩu Gmail)

function getDbConnection(): PDO {
    $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4', DB_HOST, DB_PORT, DB_NAME);
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];
    return new PDO($dsn, DB_USER, DB_PASS, $options);
}
