<?php
/**
 * Cấu hình kết nối Cơ sở dữ liệu MySQL / MariaDB (phpMyAdmin - XAMPP / Laragon / WAMP)
 * Database: mobifone_enterprise
 */

define('DB_HOST', '127.0.0.1');
define('DB_PORT', '3306');
define('DB_NAME', 'mobifone_enterprise');
define('DB_USER', 'root');
define('DB_PASS', ''); // Mặc định XAMPP/Laragon để trống password cho user root

function getDbConnection(): PDO {
    $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4', DB_HOST, DB_PORT, DB_NAME);
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];
    return new PDO($dsn, DB_USER, DB_PASS, $options);
}
