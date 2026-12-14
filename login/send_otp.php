<?php
/**
 * TRENDS FOR SALE (TFS) - EMAIL OTP DISPATCH CONTROLLER
 * Dispatches 6-digit verification codes for registration, password reset, and username recovery.
 */

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../common_php/session.php';
require_once __DIR__ . '/../common_php/rate_limiter.php';
require_once __DIR__ . '/../common_php/mailer.php';

// Only allow POST
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Method not allowed."]);
    exit();
}

// Rate Limiting (maximum 5 code requests per 10 minutes)
$rate_status = check_rate_limit('send_otp', 5, 600);
if (!$rate_status['allowed']) {
    http_response_code(429);
    echo json_encode(["success" => false, "message" => $rate_status['message']]);
    exit();
}

// CSRF Verification
$client_csrf = $_POST["csrf_token"] ?? $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
if (!verify_csrf_token($client_csrf)) {
    http_response_code(403);
    echo json_encode(["success" => false, "message" => "Security token invalid or expired. Please refresh the page."]);
    exit();
}

$email   = strtolower(trim($_POST["email"] ?? ""));
$purpose = trim($_POST["purpose"] ?? "registration");

if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(["success" => false, "message" => "Please enter a valid email address."]);
    exit();
}

if (!in_array($purpose, ['registration', 'reset_password', 'recover_username'])) {
    $purpose = 'registration';
}

$conn = require __DIR__ . '/../common_php/db.php';

// If purpose is registration: Ensure email is not already taken
if ($purpose === 'registration') {
    $checkStmt = $conn->prepare("SELECT id FROM users WHERE email = ? LIMIT 1");
    if ($checkStmt) {
        $checkStmt->bind_param("s", $email);
        $checkStmt->execute();
        $res = $checkStmt->get_result();
        if ($res->num_rows > 0) {
            $checkStmt->close();
            $conn->close();
            echo json_encode([
                "success" => false,
                "message" => "An account with this email already exists. Please sign in or use password reset."
            ]);
            exit();
        }
        $checkStmt->close();
    }
} else {
    // If purpose is recovery: Ensure an account actually exists for this email
    $checkStmt = $conn->prepare("SELECT id FROM users WHERE email = ? LIMIT 1");
    if ($checkStmt) {
        $checkStmt->bind_param("s", $email);
        $checkStmt->execute();
        $res = $checkStmt->get_result();
        if ($res->num_rows === 0) {
            $checkStmt->close();
            $conn->close();
            echo json_encode([
                "success" => false,
                "message" => "No registered account found with that email address."
            ]);
            exit();
        }
        $checkStmt->close();
    }
}

// Generate & Store 6-digit OTP
$otp = generate_otp();
$stored = store_otp($conn, $email, $otp, $purpose, 10);

if (!$stored) {
    $conn->close();
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Failed to generate security code. Please try again."]);
    exit();
}

$conn->close();

// Dispatch Email
send_verification_email($email, $otp, $purpose);

$response = [
    "success" => true,
    "message" => "Verification code sent to " . htmlspecialchars($email) . "! Please check your inbox."
];

// If local testing (XAMPP localhost), return code in response for testing convenience
$serverName = $_SERVER['SERVER_NAME'] ?? '';
$isLocal = in_array($serverName, ['localhost', '127.0.0.1', '::1']) || php_sapi_name() === 'cli';
if ($isLocal) {
    $response["dev_otp"] = $otp;
}

echo json_encode($response);
?>

