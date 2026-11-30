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
 *   { "action": "google_login", "credential": "<Google ID token từ nút Đăng nhập bằng Google>" }
 *   { "action": "google_verify_otp", "email": "...", "otp": "123456" }   // bước 2 của google_login
 *   { "action": "forgot_password", "email": "..." }          // gửi OTP về mail
 *   { "action": "reset_password", "email": "...", "otp": "123456", "newPassword": "..." }
 *   { "action": "me" }
 *   { "action": "logout" }
 *
 * Phản hồi: { "ok": true, "user": {...} }  hoặc  { "ok": false, "error": "..." }
 */

declare(strict_types=1);

require_once __DIR__ . '/../database/config.php';
require_once __DIR__ . '/redis_client.php';

// ---------------------------------------------------------------------------
// Đăng nhập bằng Google (Google Identity Services)
// ---------------------------------------------------------------------------
// OAuth 2.0 Client ID (dạng xxxxxxxx.apps.googleusercontent.com) — tạo trong
// Google Cloud Console -> APIs & Services -> Credentials (Web application).
// File src/services/auth.ts (frontend) PHẢI dùng đúng ID này để nút Google hiển thị.
// Để trống ('') => tính năng tắt, backend từ chối action google_login.
const GOOGLE_CLIENT_ID = '208632836775-r5od7u2n9jvnmgkb31gbd4s3l9tv0vnv.apps.googleusercontent.com';

// Fallback SMTP: config.php trên SERVER là bản riêng (được CI/CD bảo vệ,
// không đè) nên có thể chưa có các hằng SMTP_* -> tự định nghĩa để không lỗi.
if (!defined('SMTP_HOST')) define('SMTP_HOST', 'smtp.gmail.com');
if (!defined('SMTP_PORT')) define('SMTP_PORT', '587');
if (!defined('SMTP_USER')) define('SMTP_USER', '');
if (!defined('SMTP_PASS')) define('SMTP_PASS', '');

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

/** Gọi HTTPS GET (ưu tiên cURL, fallback file_get_contents). */
function httpGet(string $url): string|false
{
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_TIMEOUT        => 10,
        ]);
        $result = curl_exec($ch);
        curl_close($ch);
        return is_string($result) ? $result : false;
    }
    $ctx = stream_context_create(['http' => ['method' => 'GET', 'timeout' => 10]]);
    return @file_get_contents($url, false, $ctx);
}

/**
 * Xác minh Google ID Token với chính Google (tokeninfo endpoint).
 * Trả về payload nếu token HỢP LỆ (đúng aud + email đã xác minh + chưa hết hạn),
 * ngược lại trả về null. Chữ ký số của token do Google kiểm tra — client không
 * thể gửi token giả mạo.
 */
function verifyGoogleIdToken(string $idToken): ?array
{
    $raw = httpGet('https://oauth2.googleapis.com/tokeninfo?id_token=' . urlencode($idToken));
    if ($raw === false || $raw === '') {
        return null;
    }
    $payload = json_decode($raw, true);
    if (!is_array($payload)) {
        return null;
    }
    if (($payload['aud'] ?? '') !== GOOGLE_CLIENT_ID) {
        return null; // token được cấp cho một ứng dụng khác
    }
    if ((int) ($payload['exp'] ?? 0) < time()) {
        return null; // token đã hết hạn
    }
    $verified = (string) ($payload['email_verified'] ?? 'false');
    if ($verified !== 'true' && $verified !== '1') {
        return null;
    }
    if (!isValidEmailFormat((string) ($payload['email'] ?? ''))) {
        return null;
    }
    return $payload;
}

// ---------------------------------------------------------------------------
// Gửi mail OTP qua SMTP Gmail (App Password) — không cần thư viện ngoài
// ---------------------------------------------------------------------------
function smtpSend(string $toEmail, string $subject, string $body): bool
{
    $user = SMTP_USER;
    $pass = SMTP_PASS;
    if ($user === '' || $pass === '') {
        error_log('[auth.php] SMTP chua cau hinh (SMTP_USER/SMTP_PASS trong)');
        return false;
    }

    $socket = @stream_socket_client('tcp://' . SMTP_HOST . ':' . SMTP_PORT, $errno, $errstr, 15);
    if ($socket === false) {
        error_log("[auth.php] SMTP connect that bai: $errno $errstr");
        return false;
    }
    stream_set_timeout($socket, 15);

    $read = function () use ($socket): string {
        $data = '';
        while (($line = fgets($socket, 512)) !== false) {
            $data .= $line;
            // Dòng phản hồi SMTP kết thúc bằng mã + dấu cách (không phải '-')
            if (strlen($line) < 4 || $line[3] === ' ') {
                break;
            }
        }
        return $data;
    };
    $cmd = function (string $c) use ($socket, $read): string {
        fwrite($socket, $c . "\r\n");
        return $read();
    };
    $ok = function (string $resp, string $code): bool {
        return strncmp($resp, $code, 3) === 0;
    };

    try {
        $read();                       // banner 220
        $cmd('EHLO mobifone-ds.local'); // 250 ...
        if (!$ok($cmd('STARTTLS'), '220')) {
            return false;
        }
        if (!stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
            error_log('[auth.php] STARTTLS that bai');
            return false;
        }
        $cmd('EHLO mobifone-ds.local'); // 250 ... (đã mã hoá)
        $cmd('AUTH LOGIN');             // 334
        $cmd(base64_encode($user));     // 334
        if (!$ok($cmd(base64_encode($pass)), '235')) {
            error_log('[auth.php] SMTP sai tai khoan / App Password');
            return false;
        }
        if (!$ok($cmd('MAIL FROM:<' . $user . '>'), '250')) {
            return false;
        }
        if (!$ok($cmd('RCPT TO:<' . $toEmail . '>'), '250')) {
            return false;
        }
        if (!$ok($cmd('DATA'), '354')) {
            return false;
        }

        $headers = 'From: MobiFone Digital Solutions <' . $user . ">\r\n"
            . 'To: <' . $toEmail . ">\r\n"
            . 'Subject: =?UTF-8?B?' . base64_encode($subject) . "?=\r\n"
            . 'MIME-Version: 1.0' . "\r\n"
            . 'Content-Type: text/plain; charset=UTF-8' . "\r\n"
            . 'Content-Transfer-Encoding: 8bit' . "\r\n"
            . 'Date: ' . date('r') . "\r\n"
            . "\r\n";
        $cmd($headers . $body . "\r\n.");
        $cmd('QUIT');
        return true;
    } finally {
        fclose($socket);
    }
}

/** Key Redis chứa hash OTP + số lần nhập sai của email này (theo mục đích). */
function otpRedisKey(string $email, string $purpose): string
{
    // md5 để key ngắn + không đưa email thô vào tên key
    return 'mbf:otp:' . $purpose . ':' . md5(strtolower($email));
}

/** Tạo + gửi OTP tới email (lưu hash trong Redis, hiệu lực 10 phút).
 *  $purpose: 'reset' = quên mật khẩu, 'google_verify' = xác nhận đăng nhập Google. */
function issueAndSendOtp(string $email, string $purpose = 'reset'): bool
{
    $redis = mbfRedis();

    // Giới hạn: tối đa 3 lần gửi OTP / email / giờ (riêng từng mục đích).
    // Bộ đếm là 1 key Redis TTL 1 giờ — tự hết hạn, KHÔNG cần giữ lại "dòng
    // cũ" như khi lưu bảng DB. (Bản lưu bảng password_resets phải vô hiệu hóa
    // mã cũ bằng UPDATE thay vì DELETE, nếu không bộ đếm luôn thấy ≤1 dòng
    // và giới hạn 3 lần/giờ bị vô hiệu hóa hoàn toàn.)
    $cntKey = 'mbf:otpsend:' . $purpose . ':' . md5(strtolower($email));
    $sent   = $redis->incr($cntKey);
    if ($sent === 1) {
        $redis->expire($cntKey, 3600); // cửa sổ 1 giờ tính từ lần gửi đầu
    }
    if ($sent > 3) {
        return false; // im lặng — không tiết lộ ra ngoài
    }

    $otp = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);

    // Mỗi email chỉ giữ 1 mã ĐANG HIỆU LỰC cho từng mục đích: ghi ĐÈ key cũ
    // (hash cũ bị thay = mã cũ tự vô hiệu, kể cả khi chưa hết 10 phút).
    $redis->setEx(otpRedisKey($email, $purpose), 600, json_encode([
        'h' => password_hash($otp, PASSWORD_DEFAULT), // chỉ lưu hash, không lưu mã
        'a' => 0,                                     // số lần nhập SAI của mã này
    ]));

    if ($purpose === 'google_verify') {
        $subject = 'Mã xác nhận đăng nhập — MobiFone Digital Solutions';
        $body = "Xin chào,\n\n"
            . "Bạn vừa đăng nhập vào MobiFone Digital Solutions bằng tài khoản Google.\n\n"
            . "Mã xác nhận của bạn là: " . $otp . "\n\n"
            . "Mã có hiệu lực 10 phút. Nếu không phải bạn yêu cầu, hãy bảo vệ tài khoản Gmail của mình ngay.\n\n"
            . "Trân trọng,\nMobiFone Digital Solutions";
    } else {
        $subject = 'Mã OTP đặt lại mật khẩu — MobiFone Digital Solutions';
        $body = "Xin chào,\n\n"
            . "Bạn (hoặc ai đó) vừa yêu cầu đặt lại mật khẩu cho tài khoản MobiFone Digital Solutions.\n\n"
            . "Mã OTP của bạn là: " . $otp . "\n\n"
            . "Mã có hiệu lực 10 phút. Nếu không phải bạn yêu cầu, hãy bỏ qua email này.\n\n"
            . "Trân trọng,\nMobiFone Digital Solutions";
    }
    return smtpSend($email, $subject, $body);
}

/** Kiểm tra mật khẩu mới đủ mạnh (dùng chung cho reset_password). */
function assertStrongPassword(string $password): void
{
    if (strlen($password) < 8) {
        jsonResponse(['ok' => false, 'error' => 'Mật khẩu phải có tối thiểu 8 ký tự.'], 400);
    }
    if (strlen($password) > 72) {
        jsonResponse(['ok' => false, 'error' => 'Mật khẩu quá dài (tối đa 72 ký tự).'], 400);
    }
    if (!preg_match('/[A-Z]/', $password) || !preg_match('/[a-z]/', $password) || !preg_match('/[0-9]/', $password)) {
        jsonResponse(['ok' => false, 'error' => 'Mật khẩu phải bao gồm chữ hoa, chữ thường và số.'], 400);
    }
}

/** Đăng session cho người dùng (chống session fixation). */
function establishSession(array $row): void
{
    session_regenerate_id(true);
    $_SESSION['user_id'] = (int) $row['id'];
    $_SESSION['role']    = $row['role'] === 'admin' ? 'admin' : 'customer';
}

// ---------------------------------------------------------------------------
// IP client + giới hạn tốc độ đăng nhập (throttle)
// ---------------------------------------------------------------------------
/** IP có phải nội bộ/reserved (10.x, 172.16-31.x, 192.168.x, 127.x, CGNAT 100.64-127.x)? */
function isInternalIp(string $ip): bool
{
    $ip = trim($ip);
    if (filter_var($ip, FILTER_VALIDATE_IP) === false) {
        return true; // chuỗi rác — coi như nội bộ để bỏ qua
    }
    if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) === false) {
        return true; // private / reserved
    }
    $long = ip2long($ip);
    if ($long !== false && $long >= 0x64400000 && $long <= 0x647FFFFF) {
        return true; // 100.64.0.0/10 — CGNAT (hop nội bộ của proxy/ISP)
    }
    return false;
}

/** IP client cho throttle. Qua reverse proxy (Netlify), X-Forwarded-For là chuỗi
 *  [giá-trị-client-gửi(giả-mạo-được)..., IP-client-thật, IP-nội-bộ-proxy...]
 *  — proxy luôn APPEND IP thật vào SAU phần client gửi. Nên: quét từ PHẢI sang
 *  TRÁI, bỏ qua IP nội bộ, IP public đầu tiên gặp chính là IP client thật.
 *  (Bản cũ lấy phần tử đầu → bị bypass: kẻ tấn công tự đính XFF giả là dò tiếp.) */
function trustedClientIp(): string
{
    $forwardedFor = (string) ($_SERVER['HTTP_X_FORWARDED_FOR'] ?? '');
    if ($forwardedFor !== '') {
        $chain = array_map('trim', explode(',', $forwardedFor));
        for ($i = count($chain) - 1; $i >= 0; $i--) {
            if ($chain[$i] !== '' && !isInternalIp($chain[$i])) {
                return $chain[$i];
            }
        }
    }
    return (string) ($_SERVER['REMOTE_ADDR'] ?? 'cli');
}

// ---------------------------------------------------------------------------
// Giới hạn tốc độ đăng nhập: tối đa 10 lần sai liên tiếp trong 10 phút / IP
// (bộ đếm trong Redis — key tự hết hạn sau 10 phút, không cần dọn file tạm)
// ---------------------------------------------------------------------------

function loginFailKey(): string
{
    // md5 để key ngắn + không lộ IP thô vào tên key khi ai đó xem Redis
    return 'mbf:loginfail:' . md5(trustedClientIp());
}

function assertNotThrottled(): void
{
    $fails = (int) (mbfRedis()->get(loginFailKey()) ?? 0);
    if ($fails >= 10) {
        jsonResponse([
            'ok'    => false,
            'error' => 'Bạn đã nhập sai quá nhiều lần. Vui lòng thử lại sau 10 phút.',
        ], 429);
    }
}

function recordLoginFailure(): void
{
    $redis = mbfRedis();
    $key   = loginFailKey();
    $n     = $redis->incr($key);
    if ($n === 1) {
        $redis->expire($key, 600); // cửa sổ 10 phút tính từ lần sai đầu tiên
    }
}

function clearLoginFailures(): void
{
    mbfRedis()->del(loginFailKey());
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
        case 'google_login':   // Đăng nhập bằng tài khoản Google
        // -----------------------------------------------------------------
            $credential = trim((string) ($body['credential'] ?? ''));
            if ($credential === '' || GOOGLE_CLIENT_ID === '') {
                jsonResponse(['ok' => false, 'error' => 'Đăng nhập bằng Google chưa được cấu hình.'], 400);
            }

            assertNotThrottled();

            // Xác minh ID token với Google — không tin bất kỳ gì client tự khai
            $payload = verifyGoogleIdToken($credential);
            if ($payload === null) {
                recordLoginFailure();
                jsonResponse(['ok' => false, 'error' => 'Xác thực Google không thành công. Vui lòng thử lại.'], 401);
            }

            $email = normalizeEmail((string) $payload['email']);
            $name  = trim((string) ($payload['name'] ?? ''));

            $pdo = getDbConnection();
            $row = fetchUserByEmail($pdo, $email);
            $isNewAccount = false;

            // Chưa có tài khoản -> tự tạo tài khoản customer từ hồ sơ Google
            if ($row === null) {
                $stmt = $pdo->prepare(
                    'INSERT INTO users (email, password_hash, company_name, tax_id, contact_name, phone, tier, role, is_active)
                     VALUES (?, ?, ?, NULL, ?, NULL, ?, ?, 1)'
                );
                $stmt->execute([
                    mb_substr($email, 0, 150),
                    // Tài khoản Google không dùng mật khẩu -> gán chuỗi ngẫu nhiên không thể đoán
                    password_hash(bin2hex(random_bytes(24)), PASSWORD_DEFAULT),
                    mb_substr($name !== '' ? $name : $email, 0, 255),
                    mb_substr($name !== '' ? $name : explode('@', $email)[0], 0, 150),
                    'Standard',
                    'customer',
                ]);
                $row          = fetchUserById($pdo, (int) $pdo->lastInsertId());
                $isNewAccount = $row !== null;
            }

            if ($row === null || (int) $row['is_active'] !== 1) {
                jsonResponse(['ok' => false, 'error' => 'Tài khoản đang bị vô hiệu hóa.'], 403);
            }

            // Bước 2: gửi OTP xác nhận về email đã được Google xác minh.
            // Chưa tạo session — đợi nhập đúng OTP ở action google_verify_otp.
            if (!issueAndSendOtp($email, 'google_verify')) {
                jsonResponse(['ok' => false, 'error' => 'Không gửi được mã OTP. Vui lòng thử lại sau ít phút.'], 500);
            }

            clearLoginFailures();
            jsonResponse(['ok' => true, 'requireOtp' => true, 'email' => $email, 'newAccount' => $isNewAccount]);

        // -----------------------------------------------------------------
        case 'google_verify_otp':   // Bước 2 đăng nhập Google: xác nhận OTP
        // -----------------------------------------------------------------
            $email = normalizeEmail((string) ($body['email'] ?? ''));
            $otp   = trim((string) ($body['otp'] ?? ''));

            if (!isValidEmailFormat($email)) {
                jsonResponse(['ok' => false, 'error' => 'Yêu cầu không hợp lệ.'], 400);
            }
            if (!preg_match('/^[0-9]{6}$/', $otp)) {
                jsonResponse(['ok' => false, 'error' => 'Mã OTP gồm 6 chữ số.'], 400);
            }

            assertNotThrottled();

            $pdo = getDbConnection();

            // OTP lưu trong Redis: {"h": <bcrypt hash>, "a": <số lần nhập sai>}
            // Key có TTL 10 phút — hết hạn là key biến mất, không cần so ngày.
            $redis = mbfRedis();
            $otpKey = otpRedisKey($email, 'google_verify');
            $raw    = $redis->get($otpKey);
            $reset  = is_string($raw) ? json_decode($raw, true) : null;
            $hash   = is_array($reset) ? (string) ($reset['h'] ?? '') : '';
            $att    = is_array($reset) ? (int) ($reset['a'] ?? 0) : 0;

            $bail = function (string $msg, int $status, bool $cleanup = false) use ($redis, $otpKey): void {
                if ($cleanup) {
                    $redis->del($otpKey); // chốt: phải gửi lại mã mới từ đầu
                }
                jsonResponse(['ok' => false, 'error' => $msg], $status);
            };

            if ($raw === null || $hash === '') {
                $bail('Không tìm thấy mã xác nhận. Vui lòng đăng nhập bằng Google lại từ đầu.', 400);
            }
            if ($att >= 5) {
                $bail('Bạn đã nhập sai OTP quá nhiều lần. Vui lòng đăng nhập bằng Google lại.', 429, true);
            }
            if (!password_verify($otp, $hash)) {
                // Tăng số lần sai, GIỮ nguyên thời gian còn lại của key
                $left = $redis->ttl($otpKey);
                if ($left > 0) {
                    $redis->setEx($otpKey, $left, json_encode(['h' => $hash, 'a' => $att + 1]));
                }
                $bail('Mã OTP không đúng. Vui lòng kiểm tra lại.', 400);
            }

            $user = fetchUserByEmail($pdo, $email);
            if ($user === null || (int) $user['is_active'] !== 1) {
                $bail('Tài khoản không tồn tại hoặc đã bị vô hiệu hóa.', 403, true);
            }

            // OTP chỉ dùng 1 lần: xóa key ngay khi xác nhận đúng
            $redis->del($otpKey);

            clearLoginFailures();
            establishSession($user);
            jsonResponse(['ok' => true, 'user' => userRowToAuthUser($user)]);

        // -----------------------------------------------------------------
        case 'forgot_password':   // Gửi OTP đặt lại mật khẩu về email
        // -----------------------------------------------------------------
            $email = normalizeEmail((string) ($body['email'] ?? ''));
            if (!isValidEmailFormat($email)) {
                jsonResponse(['ok' => false, 'error' => 'Địa chỉ email không hợp lệ.'], 400);
            }

            $pdo = getDbConnection();
            $row = fetchUserByEmail($pdo, $email);

            // Luôn trả thông báo chung — không tiết lộ email nào có tài khoản
            // (tránh kẻ xấu dò danh sách thành viên)
            if ($row !== null && (int) $row['is_active'] === 1) {
                issueAndSendOtp($email); // nếu SMTP chưa cấu hình -> chỉ log server
            }

            jsonResponse([
                'ok'      => true,
                'message' => 'Nếu email đã được đăng ký, mã OTP đã được gửi tới hộp thư của bạn (kiểm tra cả mục Spam).',
            ]);

        // -----------------------------------------------------------------
        case 'reset_password':    // Xác nhận OTP + đặt mật khẩu mới
        // -----------------------------------------------------------------
            $email       = normalizeEmail((string) ($body['email'] ?? ''));
            $otp         = trim((string) ($body['otp'] ?? ''));
            $newPassword = (string) ($body['newPassword'] ?? '');

            if (!isValidEmailFormat($email)) {
                jsonResponse(['ok' => false, 'error' => 'Địa chỉ email không hợp lệ.'], 400);
            }
            if (!preg_match('/^[0-9]{6}$/', $otp)) {
                jsonResponse(['ok' => false, 'error' => 'Mã OTP gồm 6 chữ số.'], 400);
            }
            assertStrongPassword($newPassword);

            $pdo = getDbConnection();

            // OTP lưu trong Redis: {"h": <bcrypt hash>, "a": <số lần nhập sai>}
            // Key có TTL 10 phút — hết hạn là key biến mất, không cần so ngày.
            $redis  = mbfRedis();
            $otpKey = otpRedisKey($email, 'reset');
            $raw    = $redis->get($otpKey);
            $reset  = is_string($raw) ? json_decode($raw, true) : null;
            $hash   = is_array($reset) ? (string) ($reset['h'] ?? '') : '';
            $att    = is_array($reset) ? (int) ($reset['a'] ?? 0) : 0;

            $bail = function (string $msg, int $status, bool $cleanup = false) use ($redis, $otpKey): void {
                if ($cleanup) {
                    $redis->del($otpKey); // chốt: phải gửi lại mã mới
                }
                jsonResponse(['ok' => false, 'error' => $msg], $status);
            };

            if ($raw === null || $hash === '') {
                $bail('Không tìm thấy yêu cầu đặt lại mật khẩu. Vui lòng gửi lại mã OTP.', 400);
            }
            if ($att >= 5) {
                $bail('Bạn đã nhập sai OTP quá nhiều lần. Vui lòng gửi lại mã mới.', 429, true);
            }
            if (!password_verify($otp, $hash)) {
                // Tăng số lần sai, GIỮ nguyên thời gian còn lại của key
                $left = $redis->ttl($otpKey);
                if ($left > 0) {
                    $redis->setEx($otpKey, $left, json_encode(['h' => $hash, 'a' => $att + 1]));
                }
                $bail('Mã OTP không đúng. Vui lòng kiểm tra lại.', 400);
            }

            $user = fetchUserByEmail($pdo, $email);
            if ($user === null || (int) $user['is_active'] !== 1) {
                $bail('Tài khoản không tồn tại hoặc đã bị vô hiệu hóa.', 403, true);
            }

            // Đổi mật khẩu + dọn OTP (mỗi OTP chỉ dùng 1 lần)
            $pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?')
                ->execute([password_hash($newPassword, PASSWORD_DEFAULT), (int) $user['id']]);
            $redis->del($otpKey);

            clearLoginFailures();
            jsonResponse(['ok' => true, 'message' => 'Đặt lại mật khẩu thành công. Vui lòng đăng nhập lại.']);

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
