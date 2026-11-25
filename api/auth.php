<?php
/**
 * API Xác thực (Authentication) — Cổng Giải pháp Số MobiFone
 *
 * Toàn bộ việc kiểm tra email/mật khẩu diễn ra TRÊN MÁY CHỦ (PHP + MySQL):
 *   - Mật khẩu chỉ lưu trong bảng `users` dưới dạng bcrypt (`password_hash`).
 *   - Code frontend KHÔNG chứa bất kỳ email/mật khẩu nào.
 *   - Sau khi đăng nhập thành công, server tạo session (cookie HttpOnly)
 *     và client chỉ lưu bản sao thông tin người dùng trong bộ nhớ.
 *
 * Endpoint: POST /api/auth.php   (body JSON)
 *   { "action": "login",    "email": "...", "password": "..." }
 *   { "action": "register", "email": "...", "password": "...", "name": "...",
 *     "companyName": "...", "phone": "...", "taxId": "..." }
 *   { "action": "me" }
 *   { "action": "logout" }
 *
 * Phản hồi: { "ok": true, "user": {...} }  hoặc  { "ok": false, "error": "..." }
 */

declare(strict_types=1);

require_once __DIR__ . '/../database/config.php';

// ---------------------------------------------------------------------------
// Session: cookie HttpOnly (JS không đọc được), SameSite=Lax, Secure khi HTTPS
// ---------------------------------------------------------------------------
session_set_cookie_params([
    'lifetime' => 0,
    'path'     => '/',
    'httponly' => true,
    'samesite' => 'Lax',
    // Khi đứng sau reverse proxy (Netlify/Nginx/Load Balancer), HTTPS của client
    // được báo qua X-Forwarded-Proto chứ không phải $_SERVER['HTTPS'].
    'secure'   => isHttpsRequest(),
]);
session_name('MOBIFONE_SESS');
session_start();

function isHttpsRequest(): bool
{
    if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') {
        return true;
    }
    $forwardedProto = (string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '');
    return strcasecmp($forwardedProto, 'https') === 0;
}

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function jsonResponse(array $body, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

function readJsonBody(): array
{
    $raw = file_get_contents('php://input');
    if (!is_string($raw) || $raw === '') {
        return [];
    }
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

function normalizeEmail(string $email): string
{
    return strtolower(trim($email));
}

function isValidEmailFormat(string $email): bool
{
    return (bool) preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]+$/', $email);
}

/** Chuẩn hóa 1 dòng bảng `users` thành object người dùng trả về cho client. */
function userRowToAuthUser(array $row): array
{
    $email       = (string) $row['email'];
    $contactName = $row['contact_name'] !== null ? trim((string) $row['contact_name']) : '';
    $companyName = $row['company_name'] !== null ? trim((string) $row['company_name']) : '';

    return [
        'email'       => $email,
        'role'        => $row['role'] === 'admin' ? 'admin' : 'customer',
        'name'        => $contactName !== '' ? $contactName : ($companyName !== '' ? $companyName : explode('@', $email)[0]),
        'companyName' => $companyName,
        'phone'       => $row['phone'] !== null ? (string) $row['phone'] : '',
        'taxId'       => $row['tax_id'] !== null ? (string) $row['tax_id'] : '',
    ];
}

function fetchUserById(PDO $pdo, int $userId): ?array
{
    $stmt = $pdo->prepare(
        'SELECT id, email, password_hash, company_name, tax_id, contact_name, phone, tier, role, is_active
         FROM users WHERE id = ? LIMIT 1'
    );
    $stmt->execute([$userId]);
    $row = $stmt->fetch();
    return $row === false ? null : $row;
}

function fetchUserByEmail(PDO $pdo, string $email): ?array
{
    $stmt = $pdo->prepare(
        'SELECT id, email, password_hash, company_name, tax_id, contact_name, phone, tier, role, is_active
         FROM users WHERE email = ? LIMIT 1'
    );
    $stmt->execute([$email]);
    $row = $stmt->fetch();
    return $row === false ? null : $row;
}

/** Đăng session cho người dùng (chống session fixation). */
function establishSession(array $row): void
{
    session_regenerate_id(true);
    $_SESSION['user_id'] = (int) $row['id'];
    $_SESSION['role']    = $row['role'] === 'admin' ? 'admin' : 'customer';
}

// ---------------------------------------------------------------------------
// Giới hạn tốc độ đăng nhập: tối đa 10 lần sai liên tiếp trong 10 phút / IP
// (file tạm trong thư mục temp của server — không cần bảng DB thêm)
// ---------------------------------------------------------------------------
function throttleFilePath(): string
{
    // Khi đứng sau reverse proxy (Netlify), REMOTE_ADDR là IP của proxy —
    // dùng IP client thật trong X-Forwarded-For để giới hạn theo từng người dùng.
    $forwardedFor = (string) ($_SERVER['HTTP_X_FORWARDED_FOR'] ?? '');
    $clientIp = $forwardedFor !== '' ? trim(explode(',', $forwardedFor)[0]) : (string) ($_SERVER['REMOTE_ADDR'] ?? 'cli');
    return sys_get_temp_dir() . '/mobifone_login_throttle_' . md5($clientIp);
}

function recentLoginFailures(): array
{
    $path = throttleFilePath();
    if (!is_file($path)) {
        return [];
    }
    $decoded = json_decode((string) file_get_contents($path), true);
    if (!is_array($decoded)) {
        return [];
    }
    $now = time();
    $recent = [];
    foreach ($decoded as $ts) {
        if (is_int($ts) && $ts > $now - 600) {
            $recent[] = $ts;
        }
    }
    return $recent;
}

function assertNotThrottled(): void
{
    if (count(recentLoginFailures()) >= 10) {
        jsonResponse([
            'ok'    => false,
            'error' => 'Bạn đã nhập sai quá nhiều lần. Vui lòng thử lại sau 10 phút.',
        ], 429);
    }
}

function recordLoginFailure(): void
{
    $failures   = recentLoginFailures();
    $failures[] = time();
    file_put_contents(throttleFilePath(), json_encode($failures), LOCK_EX);
}

function clearLoginFailures(): void
{
    $path = throttleFilePath();
    if (is_file($path)) {
        @unlink($path);
    }
}

// ---------------------------------------------------------------------------
// Routing theo action
// ---------------------------------------------------------------------------
try {
    $body   = readJsonBody();
    $action = (string) ($body['action'] ?? '');

    switch ($action) {
        // -----------------------------------------------------------------
        case 'login':
        // -----------------------------------------------------------------
            $email    = normalizeEmail((string) ($body['email'] ?? ''));
            $password = (string) ($body['password'] ?? '');

            if ($email === '' || $password === '') {
                jsonResponse(['ok' => false, 'error' => 'Sai email hoặc mật khẩu'], 401);
            }

            assertNotThrottled();

            $pdo  = getDbConnection();
            $row  = fetchUserByEmail($pdo, $email);
            $valid = $row !== null
                && (int) $row['is_active'] === 1
                && password_verify($password, (string) $row['password_hash']);

            if (!$valid) {
                recordLoginFailure();
                // Thông báo chung — không tiết lộ email nào tồn tại
                jsonResponse(['ok' => false, 'error' => 'Sai email hoặc mật khẩu'], 401);
            }

            clearLoginFailures();
            establishSession($row);
            jsonResponse(['ok' => true, 'user' => userRowToAuthUser($row)]);

        // -----------------------------------------------------------------
        case 'me':
        // -----------------------------------------------------------------
            if (empty($_SESSION['user_id'])) {
                jsonResponse(['ok' => false, 'error' => 'Chưa đăng nhập'], 401);
            }

            $pdo = getDbConnection();
            $row = fetchUserById($pdo, (int) $_SESSION['user_id']);

            if ($row === null || (int) $row['is_active'] !== 1) {
                // Tài khoản bị vô hiệu hóa sau khi đăng nhập → kết thúc session
                $_SESSION = [];
                session_destroy();
                jsonResponse(['ok' => false, 'error' => 'Phiên đăng nhập đã hết hạn (401). Vui lòng đăng nhập lại.'], 401);
            }

            jsonResponse(['ok' => true, 'user' => userRowToAuthUser($row)]);

        // -----------------------------------------------------------------
        case 'logout':
        // -----------------------------------------------------------------
            $_SESSION = [];
            if (ini_get('session.use_cookies')) {
                $params = session_get_cookie_params();
                setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'] ?? '', $params['secure'], $params['httponly']);
            }
            session_destroy();
            jsonResponse(['ok' => true]);

        // -----------------------------------------------------------------
        case 'register':
        // -----------------------------------------------------------------
            $email    = normalizeEmail((string) ($body['email'] ?? ''));
            $password = (string) ($body['password'] ?? '');

            if (!isValidEmailFormat($email)) {
                jsonResponse(['ok' => false, 'error' => 'Địa chỉ email không hợp lệ.'], 400);
            }
            if (strlen($password) < 8) {
                jsonResponse(['ok' => false, 'error' => 'Mật khẩu phải có tối thiểu 8 ký tự.'], 400);
            }
            if (strlen($password) > 72) {
                jsonResponse(['ok' => false, 'error' => 'Mật khẩu quá dài (tối đa 72 ký tự).'], 400);
            }
            if (!preg_match('/[A-Z]/', $password) || !preg_match('/[a-z]/', $password) || !preg_match('/[0-9]/', $password)) {
                jsonResponse(['ok' => false, 'error' => 'Mật khẩu phải bao gồm chữ hoa, chữ thường và số.'], 400);
            }

            $pdo = getDbConnection();

            if (fetchUserByEmail($pdo, $email) !== null) {
                jsonResponse(['ok' => false, 'error' => 'Email này đã được đăng ký.'], 409);
            }

            $name        = trim((string) ($body['name'] ?? ''));
            $companyName = trim((string) ($body['companyName'] ?? ''));
            $phone       = trim((string) ($body['phone'] ?? ''));
            $taxId       = trim((string) ($body['taxId'] ?? ''));

            // Tài khoản tự đăng ký luôn là customer
            $stmt = $pdo->prepare(
                'INSERT INTO users (email, password_hash, company_name, tax_id, contact_name, phone, tier, role, is_active)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)'
            );
            $stmt->execute([
                mb_substr($email, 0, 150),
                password_hash($password, PASSWORD_DEFAULT),
                mb_substr($companyName, 0, 255),
                $taxId !== '' ? mb_substr($taxId, 0, 50) : null,
                $name !== '' ? mb_substr($name, 0, 150) : mb_substr(explode('@', $email)[0], 0, 150),
                $phone !== '' ? mb_substr($phone, 0, 30) : null,
                'Standard',
                'customer',
            ]);

            $newUserId = (int) $pdo->lastInsertId();
            $row       = fetchUserById($pdo, $newUserId);

            if ($row === null) {
                jsonResponse(['ok' => false, 'error' => 'Đăng ký không thành công. Vui lòng thử lại.'], 500);
            }

            establishSession($row);
            jsonResponse(['ok' => true, 'user' => userRowToAuthUser($row)]);

        // -----------------------------------------------------------------
        default:
        // -----------------------------------------------------------------
            jsonResponse(['ok' => false, 'error' => 'Yêu cầu không hợp lệ.'], 400);
    }
} catch (Throwable $e) {
    // Ghi log server, trả message chung — không lộ chi tiết hệ thống ra ngoài
    error_log('[auth.php] ' . $e->getMessage());
    jsonResponse(['ok' => false, 'error' => 'Máy chủ gặp sự cố. Vui lòng thử lại sau.'], 500);
}
