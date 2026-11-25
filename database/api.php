<?php
/**
 * REST API PHP kết nối trực tiếp MySQL (phpMyAdmin) cho Cổng Giải pháp Số MobiFone
 * Hỗ trợ lấy danh sách Sản phẩm, Hồ sơ đăng ký tư vấn & dùng thử 7 ngày, và Nhật ký kiểm toán (Audit Logs).
 */

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/config.php';

try {
    $pdo = getDbConnection();
    $action = $_GET['action'] ?? 'status';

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
                $stmt = $pdo->query("SELECT * FROM consultation_inquiries ORDER BY created_at DESC");
                echo json_encode(['success' => true, 'data' => $stmt->fetchAll()]);
            }
            break;

        case 'audit_logs':
            $stmt = $pdo->query("SELECT * FROM audit_logs ORDER BY iso_timestamp DESC");
            echo json_encode(['success' => true, 'data' => $stmt->fetchAll()]);
            break;

        default:
            echo json_encode([
                'success'  => true,
                'database' => DB_NAME,
                'message'  => 'Kết nối MySQL / phpMyAdmin thành công!'
            ]);
            break;
    }
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error'   => 'Không thể kết nối MySQL (phpMyAdmin): ' . $e->getMessage()
    ]);
}
