<?php
/**
 * REST API PHP kết nối trực tiếp MySQL (phpMyAdmin) cho Cổng Giải pháp Số MobiFone
 * Hỗ trợ lấy danh sách Sản phẩm, Hồ sơ đăng ký tư vấn & dùng thử 7 ngày, và Nhật ký kiểm toán (Audit Logs).
 *
 * Bảo mật (vá theo BÁO CÁO PENTEST 29/11/2026):
 * - GET inquiries + audit_logs: yêu cầu đăng nhập quyền ADMIN (trước đây lộ công khai).
 * - Bỏ CORS Access-Control-Allow-Origin: * (web dùng same-origin, không cần CORS).
 * - Action không có trong danh sách → 404; không tiết lộ tên database.
 * - Lỗi exception chỉ ghi message chung (không trả $e->getMessage() ra ngoài).
 * - POST inquiries (form công khai): giới hạn 5 lần / 10 phút / IP chống spam.
 */

header('Content-Type: application/json; charset=utf-8');

// Cùng cấu hình session với api/auth.php để đọc được session đăng nhập
session_set_cookie_params([
    'lifetime' => 0,
    'path'     => '/',
    'httponly' => true,
    'samesite' => 'Lax',
    'secure'   => (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https'),
]);
session_name('MOBIFONE_SESS');
session_start();

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require_once __DIR__ . '/config.php';

/** Chỉ cho phép ADMIN qua (session do api/auth.php thiết lập). */
function requireAdminApi(): void
{
    if ((int) ($_SESSION['user_id'] ?? 0) === 0 || ($_SESSION['role'] ?? '') !== 'admin') {
        http_response_code(401);
        echo json_encode(['success' => false, 'error' => 'Yêu cầu đăng nhập với quyền admin.']);
        exit;
    }
}

/** IP client cho throttle. Qua reverse proxy (Netlify), X-Forwarded-For là chuỗi
 *  [giá-trị-client-gửi(giả-mạo-được)..., IP-client-thật, IP-nội-bộ-proxy...] —
 *  proxy luôn append IP thật vào SAU phần client gửi. Nên quét từ PHẢI sang
 *  TRÁI, bỏ qua IP nội bộ, IP public đầu tiên gặp chính là IP client thật
 *  (trước đây lấy phần tử đầu → bị bypass trong pentest 26/11). */
function apiClientIp(): string
{
    $forwardedFor = (string) ($_SERVER['HTTP_X_FORWARDED_FOR'] ?? '');
    if ($forwardedFor !== '') {
        $chain = array_map('trim', explode(',', $forwardedFor));
        for ($i = count($chain) - 1; $i >= 0; $i--) {
            $ip = $chain[$i];
            if ($ip === '') {
                continue;
            }
            if (filter_var($ip, FILTER_VALIDATE_IP) === false) {
                continue; // chuỗi rác
            }
            if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) === false) {
                continue; // private / reserved
            }
            $long = ip2long($ip);
            if ($long !== false && $long >= 0x64400000 && $long <= 0x647FFFFF) {
                continue; // CGNAT 100.64.0.0/10
            }
            return $ip;
        }
    }
    return (string) ($_SERVER['REMOTE_ADDR'] ?? 'cli');
}

/** Giới hạn N lần ghi / 10 phút / IP (file tạm, giống throttle login). */
function assertInquiryThrottle(int $max = 5): void
{
    $path = sys_get_temp_dir() . '/mobifone_inquiry_throttle_' . md5(apiClientIp());
    $now  = time();
    $hits = [];
    if (is_file($path)) {
        $decoded = json_decode((string) file_get_contents($path), true);
        if (is_array($decoded)) {
            foreach ($decoded as $ts) {
                if (is_int($ts) && $ts > $now - 600) {
                    $hits[] = $ts;
                }
            }
        }
    }
    if (count($hits) >= $max) {
        http_response_code(429);
        echo json_encode(['success' => false, 'error' => 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau 10 phút.']);
        exit;
    }
    $hits[] = $now;
    file_put_contents($path, json_encode($hits), LOCK_EX);
}

try {
    $pdo = getDbConnection();
    $action = $_GET['action'] ?? '';

    switch ($action) {
        case 'products':
            $stmt = $pdo->query("
                SELECT p.*, c.name AS category_name
                FROM products p
                JOIN categories c ON p.category_id = c.id
                ORDER BY p.created_at DESC
            ");
            echo json_encode(['success' => true, 'data' => $stmt->fetchAll()]);
            break;

        case 'inquiries':
            if ($_SERVER['REQUEST_METHOD'] === 'POST') {
                // Form tư vấn là form công khai — giữ mở nhưng chống spam theo IP
                assertInquiryThrottle(5);
                $payload = json_decode(file_get_contents('php://input'), true);
                $stmt = $pdo->prepare("
                    INSERT INTO consultation_inquiries (
                        id, company_name, tax_id, contact_name, position, email, phone,
                        province, product_summary, product_category, user_scale,
                        trial_duration, trial_start_date, bill_start_date,
                        monthly_price_after_trial, status, notes
                    ) VALUES (
                        :id, :company_name, :tax_id, :contact_name, :position, :email, :phone,
                        :province, :product_summary, :product_category, :user_scale,
                        :trial_duration, :trial_start_date, :bill_start_date,
                        :monthly_price_after_trial, 'pending_activation', :notes
                    )
                ");
                $stmt->execute([
                    ':id'                        => $payload['ticketId'] ?? ('MBF-' . rand(100000, 999999)),
                    ':company_name'              => $payload['companyName'] ?? '',
                    ':tax_id'                    => $payload['taxId'] ?? 'Chưa cập nhật',
                    ':contact_name'              => $payload['contactName'] ?? '',
                    ':position'                  => $payload['position'] ?? 'Đại diện doanh nghiệp',
                    ':email'                     => $payload['email'] ?? '',
                    ':phone'                     => $payload['phone'] ?? '',
                    ':province'                  => $payload['province'] ?? 'TP. Hồ Chí Minh',
                    ':product_summary'           => implode(', ', $payload['selectedProducts'] ?? []),
                    ':product_category'          => $payload['productCategory'] ?? 'Điện toán đám mây',
                    ':user_scale'                => $payload['userScale'] ?? '20 - 50 người',
                    ':trial_duration'            => $payload['trialDuration'] ?? 'Dùng thử 7 ngày',
                    ':trial_start_date'          => date('d/m/Y'),
                    ':bill_start_date'           => date('d/m/Y', strtotime('+8 days')),
                    ':monthly_price_after_trial' => $payload['totalPostTrialPriceFormatted'] ?? '0 VNĐ',
                    ':notes'                     => $payload['notes'] ?? ''
                ]);
                echo json_encode(['success' => true, 'message' => 'Đã lưu hồ sơ tư vấn vào MySQL (phpMyAdmin)']);
            } else {
                // Danh sách hồ sơ tư vấn chứa PII doanh nghiệp — chỉ ADMIN được xem
                requireAdminApi();
                $stmt = $pdo->query("SELECT * FROM consultation_inquiries ORDER BY created_at DESC");
                echo json_encode(['success' => true, 'data' => $stmt->fetchAll()]);
            }
            break;

        case 'audit_logs':
            // Nhật ký kiểm toán — chỉ ADMIN được xem
            requireAdminApi();
            $stmt = $pdo->query("SELECT * FROM audit_logs ORDER BY iso_timestamp DESC");
            echo json_encode(['success' => true, 'data' => $stmt->fetchAll()]);
            break;

        default:
            // Action lạ → 404, không tiết lộ thông tin hệ thống
            http_response_code(404);
            echo json_encode(['success' => false, 'error' => 'Không tìm thấy API.']);
            break;
    }
} catch (Throwable $e) {
    // Ghi chi tiết ra log server (error_log), trả message chung ra ngoài
    error_log('[api.php] ' . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error'   => 'Hệ thống gặp sự cố. Vui lòng thử lại sau.'
    ]);
}
