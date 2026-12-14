<?php
/**
 * TRENDS FOR SALE (TFS) - SECURE PASSWORD RESET CONTROLLER
 * Verifies identity via Email OTP verification code or registered phone/DOB attributes,
 * then updates the password hash.
 */

require_once __DIR__ . '/../common_php/session.php';
require_once __DIR__ . '/../common_php/rate_limiter.php';
require_once __DIR__ . '/../common_php/mailer.php';

function send_response($success, $message, $http_code = 200) {
    $is_ajax = (!empty($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) === 'xmlhttprequest')
            || (isset($_SERVER['HTTP_ACCEPT']) && strpos($_SERVER['HTTP_ACCEPT'], 'application/json') !== false)
            || (!empty($_POST['is_ajax']));

    if ($is_ajax) {
        http_response_code($http_code);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(["success" => $success, "message" => $message]);
        exit();
    } else {
        $status = $success ? 'success' : 'error';
        $url = 'forgot_login.html?status=' . urlencode($status) . '&msg=' . urlencode($message) . '&tab=tab-reset-password';
        header("Location: " . $url);
        exit();
    }
}

// Only allow POST
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    send_response(false, "Method not allowed.", 405);
}

// Rate Limiting (5 attempts max, 600s cooldown)
$rate_status = check_rate_limit('reset_password', 5, 600);
if (!$rate_status['allowed']) {
    send_response(false, $rate_status['message'], 429);
}

// CSRF Verification
$client_csrf = $_POST["csrf_token"] ?? $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
if (!verify_csrf_token($client_csrf)) {
    send_response(false, "Security token invalid or expired. Please refresh the page.", 403);
}

// Input Extraction
$email           = strtolower(trim($_POST["email"] ?? ""));
$otpCode         = trim($_POST["otpCode"] ?? "");
$username        = trim($_POST["username"] ?? "");
$mobileNumber    = trim($_POST["mobileNumber"] ?? "");
$dateOfBirth     = trim($_POST["dateOfBirth"] ?? "");
$newPassword     = $_POST["newPassword"] ?? "";
$confirmPassword = $_POST["confirmPassword"] ?? "";

if (empty($newPassword) || empty($confirmPassword)) {
    send_response(false, "New password and password confirmation are required.");
}

if ($newPassword !== $confirmPassword) {
    send_response(false, "New password and confirmation do not match.");
}

if (strlen($newPassword) < 8 || strlen($newPassword) > 128) {
    send_response(false, "Password must be between 8 and 128 characters long.");
}

$conn = require __DIR__ . '/../common_php/db.php';
$verifiedUserId = null;

// Method A: Email + OTP Verification (Primary modern method)
if (!empty($email) && !empty($otpCode)) {
    if (!verify_otp($conn, $email, $otpCode, 'reset_password')) {
        $conn->close();
        record_failed_attempt('reset_password', 5, 600);
        send_response(false, "Invalid or expired verification code. Please check your email or click Send Code.");
    }

    $stmt = $conn->prepare("SELECT id FROM users WHERE email = ? LIMIT 1");
    if ($stmt) {
        $stmt->bind_param("s", $email);
        $stmt->execute();
        $res = $stmt->get_result();
        if ($row = $res->fetch_assoc()) {
            $verifiedUserId = $row['id'];
        }
        $stmt->close();
    }
} 
// Method B: Username + Phone / DOB Verification (Alternative/Legacy method)
elseif (!empty($username) && !empty($mobileNumber)) {
    $stmt = $conn->prepare("SELECT id, mobile_number, date_of_birth FROM users WHERE username = ? LIMIT 1");
    if ($stmt) {
        $stmt->bind_param("s", $username);
        $stmt->execute();
        $res = $stmt->get_result();
        if ($row = $res->fetch_assoc()) {
            $submittedDigits = preg_replace('/[^0-9]/', '', $mobileNumber);
            $storedDigits    = preg_replace('/[^0-9]/', '', $row['mobile_number'] ?? '');

            $phoneMatches = !empty($submittedDigits) && !empty($storedDigits) && (
                $submittedDigits === $storedDigits ||
                substr($submittedDigits, -10) === substr($storedDigits, -10)
            );

            $storedDob = (!empty($row['date_of_birth']) && $row['date_of_birth'] !== '0000-00-00') ? $row['date_of_birth'] : '';
            $dobMatches = true;
            if (!empty($storedDob) && !empty($dateOfBirth)) {
                $dobMatches = ($dateOfBirth === $storedDob);
            } elseif (!empty($storedDob) && empty($dateOfBirth)) {
                $dobMatches = false;
            }

            if ($phoneMatches && $dobMatches) {
                $verifiedUserId = $row['id'];
            }
        }
        $stmt->close();
    }
} else {
    $conn->close();
    send_response(false, "Please provide your email and 6-digit verification code, or your username and phone number.");
}

if (!$verifiedUserId) {
    $conn->close();
    record_failed_attempt('reset_password', 5, 600);
    send_response(false, "Verification failed: Identity details do not match any registered account.");
}

// Identity Verified: Update password hash securely
$newHash = password_hash($newPassword, PASSWORD_DEFAULT);
$updateStmt = $conn->prepare("UPDATE users SET password = ? WHERE id = ?");

if (!$updateStmt) {
    $conn->close();
    send_response(false, "Could not prepare password update statement.", 500);
}

$updateStmt->bind_param("si", $newHash, $verifiedUserId);

if ($updateStmt->execute()) {
    reset_rate_limit('reset_password');
    send_response(true, "Password updated successfully! You can now use your new password.");
} else {
    send_response(false, "Failed to update password in database.", 500);
}

$updateStmt->close();
$conn->close();
?>
