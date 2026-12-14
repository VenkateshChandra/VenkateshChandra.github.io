<?php
/**
 * TRENDS FOR SALE (TFS) - EMAIL DISPATCHER & OTP VERIFICATION SERVICE
 * Generates 6-digit cryptographic verification codes, handles HTML email delivery,
 * and verifies codes against database expiration timestamps.
 */

// Prevent direct access
if (basename(__FILE__) === basename($_SERVER['SCRIPT_FILENAME'])) {
    http_response_code(403);
    exit('Direct access forbidden.');
}

require_once __DIR__ . '/session.php';

/**
 * Generate a cryptographically secure 6-digit OTP code
 */
function generate_otp() {
    return str_pad((string)random_int(100000, 999999), 6, '0', STR_PAD_LEFT);
}

/**
 * Store an OTP code in the database with an expiration window (default: 10 minutes)
 */
function store_otp($conn, $email, $otp, $purpose = 'registration', $expiry_minutes = 10) {
    $cleanEmail = strtolower(trim($email));
    
    // Purge previous codes for this email and purpose
    $delStmt = $conn->prepare("DELETE FROM email_verifications WHERE email = ? AND purpose = ?");
    if ($delStmt) {
        $delStmt->bind_param("ss", $cleanEmail, $purpose);
        $delStmt->execute();
        $delStmt->close();
    }

    $expiresAt = date('Y-m-d H:i:s', time() + ($expiry_minutes * 60));

    $insStmt = $conn->prepare("INSERT INTO email_verifications (email, otp_code, purpose, expires_at) VALUES (?, ?, ?, ?)");
    if ($insStmt) {
        $insStmt->bind_param("ssss", $cleanEmail, $otp, $purpose, $expiresAt);
        $result = $insStmt->execute();
        $insStmt->close();
        return $result;
    }
    return false;
}

/**
 * Verify an OTP code for a given email and purpose
 */
function verify_otp($conn, $email, $otp, $purpose = 'registration') {
    $cleanEmail = strtolower(trim($email));
    $cleanOtp   = trim($otp);

    if (empty($cleanEmail) || empty($cleanOtp)) {
        return false;
    }

    $stmt = $conn->prepare("SELECT id, expires_at FROM email_verifications WHERE email = ? AND otp_code = ? AND purpose = ? ORDER BY id DESC LIMIT 1");
    if (!$stmt) {
        return false;
    }

    $stmt->bind_param("sss", $cleanEmail, $cleanOtp, $purpose);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($row = $result->fetch_assoc()) {
        $stmt->close();

        // Check if expired
        if (strtotime($row['expires_at']) >= time()) {
            // Delete used code to prevent replay attacks
            $delStmt = $conn->prepare("DELETE FROM email_verifications WHERE id = ?");
            if ($delStmt) {
                $delStmt->bind_param("i", $row['id']);
                $delStmt->execute();
                $delStmt->close();
            }
            return true;
        }
    } else {
        $stmt->close();
    }

    return false;
}

/**
 * Send branded HTML email with the 6-digit OTP code
 */
function send_verification_email($toEmail, $otp, $purpose = 'registration') {
    start_secure_session();

    $cleanEmail = trim($toEmail);
    if (!filter_var($cleanEmail, FILTER_VALIDATE_EMAIL)) {
        return false;
    }

    // Save in session for local testing support
    $_SESSION['last_otp_' . $purpose] = [
        'email' => $cleanEmail,
        'code'  => $otp,
        'time'  => time()
    ];

    $purposeTitles = [
        'registration'     => 'Verify Your New Account',
        'reset_password'   => 'Password Reset Verification Code',
        'recover_username' => 'Account Username Recovery Code'
    ];

    $title = $purposeTitles[$purpose] ?? 'Security Verification Code';
    $subject = "Trends For Sale - {$title}: {$otp}";

    $messageHtml = '
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; background-color: #090d16; color: #f1f5f9; margin: 0; padding: 24px; }
        .email-card { max-width: 520px; margin: 0 auto; background: #0f172a; border: 1px solid #1e293b; border-radius: 12px; padding: 36px 28px; text-align: center; }
        .brand-logo { font-size: 20px; font-weight: 800; color: #00e5ff; letter-spacing: 0.05em; text-transform: uppercase; margin-bottom: 20px; }
        .headline { font-size: 22px; font-weight: 700; color: #ffffff; margin-bottom: 12px; }
        .instructions { font-size: 14px; color: #94a3b8; line-height: 1.6; margin-bottom: 28px; }
        .code-box { display: inline-block; background: rgba(0, 229, 255, 0.1); border: 2px dashed #00e5ff; border-radius: 8px; padding: 14px 28px; font-size: 32px; font-weight: 800; letter-spacing: 0.25em; color: #00e5ff; font-family: "Courier New", Courier, monospace; margin-bottom: 28px; }
        .footer-note { font-size: 12px; color: #64748b; line-height: 1.5; border-top: 1px solid #1e293b; padding-top: 20px; }
      </style>
    </head>
    <body>
      <div class="email-card">
        <div class="brand-logo">Trends For Sale</div>
        <div class="headline">' . htmlspecialchars($title) . '</div>
        <div class="instructions">
          Use the 6-digit verification code below to complete your verification on the Trends For Sale platform. This code is valid for <strong>10 minutes</strong>.
        </div>
        <div class="code-box">' . htmlspecialchars($otp) . '</div>
        <div class="footer-note">
          If you did not request this verification code, please ignore this email. No changes will be made to your account.<br>&copy; ' . date('Y') . ' Trends For Sale (trendsforsale.com).
        </div>
      </div>
    </body>
    </html>';

    $headers  = "MIME-Version: 1.0\r\n";
    $headers .= "Content-Type: text/html; charset=UTF-8\r\n";
    $headers .= "From: Trends For Sale <noreply@trendsforsale.com>\r\n";
    $headers .= "Reply-To: support@trendsforsale.com\r\n";
    $headers .= "X-Mailer: PHP/" . phpversion();

    // Send using native PHP mail (works seamlessly on Hostinger production)
    $mailSent = @mail($cleanEmail, $subject, $messageHtml, $headers);

    // Always succeed in recording on localhost so local testing works uninterrupted
    $serverName = $_SERVER['SERVER_NAME'] ?? '';
    $isLocal = in_array($serverName, ['localhost', '127.0.0.1', '::1']) || php_sapi_name() === 'cli';
    if ($isLocal) {
        return true;
    }

    return $mailSent;
}

