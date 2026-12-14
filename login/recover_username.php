<?php
/**
 * TRENDS FOR SALE (TFS) - USERNAME RECOVERY CONTROLLER
 * Recovers forgotten username via Email OTP verification or registered phone attributes.
 */

require_once __DIR__ . '/../common_php/session.php';
require_once __DIR__ . '/../common_php/rate_limiter.php';
require_once __DIR__ . '/../common_php/mailer.php';

function send_recovery_response($success, $message, $username = null, $http_code = 200) {
    $is_ajax = (!empty($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) === 'xmlhttprequest')
            || (isset($_SERVER['HTTP_ACCEPT']) && strpos($_SERVER['HTTP_ACCEPT'], 'application/json') !== false)
            || (!empty($_POST['is_ajax']));

    if ($is_ajax) {
        http_response_code($http_code);
        header('Content-Type: application/json; charset=utf-8');
        $payload = ["success" => $success, "message" => $message];
        if ($username !== null) {
            $payload["username"] = $username;
        }
        echo json_encode($payload);
        exit();
    } else {
        $status = $success ? 'success' : 'error';
        $url = 'forgot_login.html?status=' . urlencode($status) . '&msg=' . urlencode($message) . '&tab=tab-recover-username';
        if ($username !== null) {
            $url .= '&user=' . urlencode($username);
        }
        header("Location: " . $url);
        exit();
    }
}

// Only allow POST
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    send_recovery_response(false, "Method not allowed.", null, 405);
}

// Rate Limiting (5 attempts max, 600s cooldown)
$rate_status = check_rate_limit('recover_username', 5, 600);
if (!$rate_status['allowed']) {
    send_recovery_response(false, $rate_status['message'], null, 429);
}

// CSRF Verification
$client_csrf = $_POST["csrf_token"] ?? $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
if (!verify_csrf_token($client_csrf)) {
    send_recovery_response(false, "Security token invalid or expired. Please refresh the page.", null, 403);
}

// Input Extraction
$email        = strtolower(trim($_POST["email"] ?? ""));
$otpCode      = trim($_POST["otpCode"] ?? "");
$mobileNumber = trim($_POST["mobileNumber"] ?? "");
$dateOfBirth  = trim($_POST["dateOfBirth"] ?? "");
$firstName    = trim($_POST["firstName"] ?? "");

$conn = require __DIR__ . '/../common_php/db.php';
$matchedUsername = null;

// Method A: Email + OTP Verification (Primary modern method)
if (!empty($email) && !empty($otpCode)) {
    if (!verify_otp($conn, $email, $otpCode, 'recover_username')) {
        $conn->close();
        record_failed_attempt('recover_username', 5, 600);
        send_recovery_response(false, "Invalid or expired verification code. Please check your email or click Send Code.");
    }

    $stmt = $conn->prepare("SELECT username FROM users WHERE email = ? LIMIT 1");
    if ($stmt) {
        $stmt->bind_param("s", $email);
        $stmt->execute();
        $res = $stmt->get_result();
        if ($row = $res->fetch_assoc()) {
            $matchedUsername = $row['username'];
        }
        $stmt->close();
    }
}
// Method B: Phone Number + DOB / First Name Verification
elseif (!empty($mobileNumber)) {
    $stmt = $conn->prepare("SELECT id, username, first_name, mobile_number, date_of_birth FROM users");
    if ($stmt) {
        $stmt->execute();
        $result = $stmt->get_result();
        $submittedDigits = preg_replace('/[^0-9]/', '', $mobileNumber);

        while ($row = $result->fetch_assoc()) {
            $storedDigits = preg_replace('/[^0-9]/', '', $row['mobile_number'] ?? '');
            $phoneMatches = !empty($submittedDigits) && !empty($storedDigits) && (
                $submittedDigits === $storedDigits ||
                substr($submittedDigits, -10) === substr($storedDigits, -10)
            );

            if ($phoneMatches) {
                $storedDob = (!empty($row['date_of_birth']) && $row['date_of_birth'] !== '0000-00-00') ? $row['date_of_birth'] : '';
                if (!empty($dateOfBirth) && !empty($storedDob)) {
                    if ($dateOfBirth === $storedDob) {
                        $matchedUsername = $row['username'];
                        break;
                    }
                } elseif (!empty($firstName) && !empty($row['first_name'])) {
                    if (strcasecmp($firstName, $row['first_name']) === 0) {
                        $matchedUsername = $row['username'];
                        break;
                    }
                } else {
                    $matchedUsername = $row['username'];
                    break;
                }
            }
        }
        $stmt->close();
    }
} else {
    $conn->close();
    send_recovery_response(false, "Please provide your email and 6-digit code, or your registered phone number.");
}

$conn->close();

if ($matchedUsername) {
    reset_rate_limit('recover_username');
    send_recovery_response(true, "Account verified! Your registered username is: " . htmlspecialchars($matchedUsername, ENT_QUOTES, 'UTF-8'), $matchedUsername);
} else {
    record_failed_attempt('recover_username', 5, 600);
    send_recovery_response(false, "No account found matching those verification details. Please verify your information and try again.");
}
?>
