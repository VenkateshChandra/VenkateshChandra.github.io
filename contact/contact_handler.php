<?php
/**
 * TRENDS FOR SALE (TFS) - CONTACT & FEEDBACK FORM HANDLER
 * Secure POST endpoint with Rate Limiting, CSRF verification, Honeypot anti-spam,
 * MySQL persistence, and email notification support.
 */

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../common_php/session.php';
require_once __DIR__ . '/../common_php/rate_limiter.php';

// 1. Only allow POST requests
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Method not allowed. POST required."]);
    exit();
}

// 2. Anti-Spam Honeypot Check (bots typically populate hidden fields)
$honeypot = trim($_POST['honeypot'] ?? '');
if (!empty($honeypot)) {
    // Silently return success to bot without storing spam
    echo json_encode(["success" => true, "message" => "Message received. Thank you!"]);
    exit();
}

// 3. Rate Limiting Check (max 5 submissions per 5 minutes per session)
$rate_status = check_rate_limit('contact_form', 5, 300);
if (!$rate_status['allowed']) {
    http_response_code(429);
    echo json_encode(["success" => false, "message" => $rate_status['message']]);
    exit();
}

// 4. CSRF Token Verification
$client_csrf = $_POST["csrf_token"] ?? $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
if (!verify_csrf_token($client_csrf)) {
    // If session just expired, log and notify gracefully
    http_response_code(403);
    echo json_encode(["success" => false, "message" => "Security token expired. Please refresh the page and try again."]);
    exit();
}

// 5. Input Extraction & Validation
$name    = trim($_POST["name"] ?? "");
$email   = trim($_POST["email"] ?? "");
$topic   = trim($_POST["topic"] ?? "general");
$message = trim($_POST["message"] ?? "");

// Validate Name
if (empty($name) || mb_strlen($name) > 100) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Please provide a valid name (maximum 100 characters)."]);
    exit();
}

// Validate Email
if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 150) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Please enter a valid email address."]);
    exit();
}

// Allowed inquiry topics
$allowed_topics = [
    'hardware'  => 'Hardware Protocol / Vector CAN Support',
    'converter' => 'New Unit Converter Request',
    'bug'       => 'Bug Report / Hardware Compatibility',
    'collab'    => 'Engineering Collaboration / General'
];
$topic_label = $allowed_topics[$topic] ?? 'General Inquiry';

// Validate Message
if (empty($message) || mb_strlen($message) < 10) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Please enter a descriptive message (minimum 10 characters)."]);
    exit();
}
if (mb_strlen($message) > 4000) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Message is too long (maximum 4000 characters)."]);
    exit();
}

// Capture client metadata
$ip_address = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
$user_agent = substr($_SERVER['HTTP_USER_AGENT'] ?? 'Unknown', 0, 250);

// 6. Database Storage with auto-table initialization
$db_saved = false;
try {
    $conn = require __DIR__ . '/../common_php/db.php';
    if ($conn && !$conn->connect_error) {
        // Create table if not present
        $create_sql = "CREATE TABLE IF NOT EXISTS contact_messages (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(120) NOT NULL,
            email VARCHAR(160) NOT NULL,
            topic VARCHAR(60) NOT NULL,
            message TEXT NOT NULL,
            ip_address VARCHAR(45) DEFAULT NULL,
            user_agent VARCHAR(255) DEFAULT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";
        $conn->query($create_sql);

        // Insert message securely
        $stmt = $conn->prepare("INSERT INTO contact_messages (name, email, topic, message, ip_address, user_agent) VALUES (?, ?, ?, ?, ?, ?)");
        if ($stmt) {
            $stmt->bind_param("ssssss", $name, $email, $topic, $message, $ip_address, $user_agent);
            if ($stmt->execute()) {
                $db_saved = true;
            }
            $stmt->close();
        }
    }
} catch (Exception $e) {
    error_log("Contact form DB error: " . $e->getMessage());
}

// 7. Redundant File Backup Archive (ensures messages are never lost if DB is in maintenance)
$archive_dir = __DIR__ . '/../common_data';
if (!is_dir($archive_dir)) {
    @mkdir($archive_dir, 0750, true);
}
$archive_file = $archive_dir . '/contact_inquiries.log';
$log_entry = sprintf(
    "[%s] IP: %s | Name: %s | Email: %s | Topic: %s\nMessage:\n%s\n%s\n\n",
    date('Y-m-d H:i:s'),
    $ip_address,
    $name,
    $email,
    $topic_label,
    $message,
    str_repeat('-', 70)
);
@file_put_contents($archive_file, $log_entry, FILE_APPEND | LOCK_EX);

// 8. Attempt Email Notification to Site Administrators
$to = "support@trends-for-sale.com, venkateshchandra.a@gmail.com";
$subject = "TFS New Inquiry: [{$topic_label}] from {$name}";
$email_body = "You have received a new contact submission from Trends For Sale (TFS):\n\n"
            . "Name: {$name}\n"
            . "Email: {$email}\n"
            . "Topic: {$topic_label}\n"
            . "Date: " . date('Y-m-d H:i:s') . "\n"
            . "IP Address: {$ip_address}\n\n"
            . "Message:\n{$message}\n\n"
            . "--\nTrends For Sale Automated Contact Dispatcher";

$headers = "From: noreply@trends-for-sale.com\r\n"
         . "Reply-To: {$email}\r\n"
         . "X-Mailer: PHP/" . phpversion();

// Silence warning if mail transport is not configured on local XAMPP
@mail($to, $subject, $email_body, $headers);

// 9. Send Success Response to Client
echo json_encode([
    "success" => true,
    "message" => "Thank you, " . htmlspecialchars($name, ENT_QUOTES, 'UTF-8') . "! Your message has been received by TFS Engineering. We will review it and get back to your email shortly."
]);
exit();
