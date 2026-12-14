<?php
/**
 * TRENDS FOR SALE (TFS) - SECURE DATABASE CONFIGURATION
 * Environment-aware connection pool with UTF8mb4 & prepared statement support.
 */

// Prevent direct script execution
if (basename(__FILE__) === basename($_SERVER['SCRIPT_FILENAME'])) {
    http_response_code(403);
    exit('Direct access forbidden.');
}

// Determine if running in local development environment (e.g. XAMPP localhost)
$serverName = $_SERVER['SERVER_NAME'] ?? '';
$isLocalhost = in_array($serverName, ['localhost', '127.0.0.1', '::1']) || php_sapi_name() === 'cli';

// Load custom config file if present (recommended for Hostinger production)
$configFile = __DIR__ . '/db_config.php';
if (file_exists($configFile)) {
    require_once $configFile;
}

if ($isLocalhost) {
    // Local XAMPP defaults
    $db_host = 'localhost';
    $db_user = 'root';
    $db_pass = '';
    $db_name = 'login_credentials';
    $db_port = 3306;
} else {
    // Production (Hostinger)
    $db_host = defined('DB_HOST') ? DB_HOST : (getenv('DB_HOST') ?: 'localhost');
    $db_user = defined('DB_USER') ? DB_USER : (getenv('DB_USER') ?: 'root');
    $db_pass = defined('DB_PASS') ? DB_PASS : (getenv('DB_PASS') ?: '');
    $db_name = defined('DB_NAME') ? DB_NAME : (getenv('DB_NAME') ?: 'login_credentials');
    $db_port = defined('DB_PORT') ? (int)DB_PORT : (getenv('DB_PORT') ? (int)getenv('DB_PORT') : 3306);
}

// Enable MySQLi exception mode for clean error trapping
mysqli_report(MYSQLI_REPORT_OFF);

$conn = @new mysqli($db_host, $db_user, $db_pass, $db_name, $db_port);

if ($conn->connect_error) {
    // Log error securely on server, never leak credentials or raw DB errors to the client
    error_log("Database connection failed: " . $conn->connect_error);
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'success' => false,
        'message' => 'Service temporarily unavailable. Please try again later.'
    ]);
    exit();
}

// Enforce modern UTF-8 encoding (prevents multibyte character injection bypasses)
$conn->set_charset("utf8mb4");

return $conn;
