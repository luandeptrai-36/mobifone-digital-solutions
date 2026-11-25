<?php
/**
 * Tạo / cập nhật tài khoản người dùng — chạy MỘT LẦN qua terminal sau khi
 * Import database/mobifone_enterprise.sql vào MySQL.
 *
 * Lý do tồn tại: file SQL công khai KHÔNG seed sẵn tài khoản nào (để không lộ
 * hash mật khẩu khi đẩy source lên GitHub). Script này tạo tài khoản trực tiếp
 * trong MySQL với mật khẩu do bạn nhập — mật khẩu chỉ được hash bcrypt và ghi
 * vào DB, không lưu trong bất kỳ file nào của source.
 *
 * Cách chạy (từ thư mục `database/`, terminal đã có PHP):
 *   php setup_admin.php admin@example.com 'MậtKhầuCủaBạn'            → tài khoản ADMIN
 *   php setup_admin.php khachhang@mobifone.vn 'MậtKhẩuDemo' customer → tài khoản CUSTOMER
 *
 * Nếu email đã tồn tại trong bảng `users`, script sẽ CẬP NHẬT mật khẩu
 * (không tạo trùng).
 */

declare(strict_types=1);

require_once __DIR__ . '/config.php';

if (PHP_SAPI !== 'cli') {
    die("Script này chỉ chạy qua dòng lệnh (php CLI) để mật khẩu không đi qua web.\n");
}

$email    = isset($argv[1]) ? strtolower(trim((string) $argv[1])) : '';
$password = isset($argv[2]) ? (string) $argv[2] : '';
$roleArg  = strtolower(trim((string) ($argv[3] ?? 'admin')));
$role     = $roleArg === 'admin' ? 'admin' : 'customer';

if ($email === '' || $password === '') {
    fwrite(STDERR, "Cú pháp: php setup_admin.php <email> <mật khẩu> [admin|customer]\n");
    fwrite(STDERR, "Ví dụ:   php setup_admin.php admin@example.com 'MậtKhẩuCủaBạn'\n");
    exit(1);
}

if (!preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]+$/', $email)) {
    fwrite(STDERR, "Lỗi: địa chỉ email không hợp lệ.\n");
    exit(1);
}

if (strlen($password) < 8) {
    fwrite(STDERR, "Lỗi: mật khẩu phải có tối thiểu 8 ký tự.\n");
    exit(1);
}

try {
    $pdo = getDbConnection();

    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $existing = $stmt->fetch();

    $hash = password_hash($password, PASSWORD_DEFAULT);

    if ($existing !== false) {
        $update = $pdo->prepare(
            'UPDATE users SET password_hash = ?, role = ?, is_active = 1 WHERE email = ?'
        );
        $update->execute([$hash, $role, $email]);
        echo "Đã CẬP NHẬT tài khoản '{$email}' (vai trò: {$role}) với mật khẩu mới.\n";
    } else {
        $insert = $pdo->prepare(
            'INSERT INTO users (email, password_hash, company_name, contact_name, tier, role, is_active)
             VALUES (?, ?, ?, ?, ?, ?, 1)'
        );
        $insert->execute([
            $email,
            $hash,
            $role === 'admin'
                ? 'Ban Quản trị & Thẩm định Giải pháp Số MobiFone'
                : 'Khách hàng doanh nghiệp',
            $role === 'admin' ? 'Quản trị viên' : explode('@', $email)[0],
            $role === 'admin' ? 'Enterprise VIP' : 'Standard',
            $role,
        ]);
        echo "Đã TẠO tài khoản '{$email}' (vai trò: {$role}).\n";
    }

    echo "Mật khẩu đã được hash bcrypt và lưu trong MySQL — không xuất hiện trong source code.\n";
    exit(0);
} catch (Throwable $e) {
    fwrite(STDERR, 'Lỗi kết nối/ghi database: ' . $e->getMessage() . "\n");
    exit(1);
}
