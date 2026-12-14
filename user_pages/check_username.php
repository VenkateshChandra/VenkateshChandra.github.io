<?php
/**
 * TRENDS FOR SALE (TFS) - REAL-TIME USERNAME AVAILABILITY CHECKER
 * Checks whether a proposed username is available or already claimed.
 */

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../common_php/session.php';
start_secure_session();

$username = trim($_REQUEST['username'] ?? '');

if (empty($username)) {
    echo json_encode([
        "available" => false,
        "message"   => "Username cannot be empty."
    ]);
    exit();
}

// Regex check (3-30 chars, alphanumeric + underscores)
if (!preg_match('/^[a-zA-Z0-9_]{3,30}$/', $username)) {
    echo json_encode([
        "available" => false,
        "message"   => "Username must be 3-30 characters long and contain only letters, numbers, and underscores."
    ]);
    exit();
}

$conn = require __DIR__ . '/../common_php/db.php';
$currentUserId = isset($_SESSION['user_id']) ? (int)$_SESSION['user_id'] : 0;

if ($currentUserId > 0) {
    // Exclude current user's existing username
    $stmt = $conn->prepare("SELECT id FROM users WHERE username = ? AND id != ? LIMIT 1");
    $stmt->bind_param("si", $username, $currentUserId);
} else {
    $stmt = $conn->prepare("SELECT id FROM users WHERE username = ? LIMIT 1");
    $stmt->bind_param("s", $username);
}

if (!$stmt) {
    http_response_code(500);
    echo json_encode(["available" => false, "message" => "Database check error."]);
    exit();
}

$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $stmt->close();
    $conn->close();
    echo json_encode([
        "available" => false,
        "message"   => "The username '{$username}' is already taken."
    ]);
} else {
    $stmt->close();
    $conn->close();
    echo json_encode([
        "available" => true,
        "message"   => "The username '{$username}' is available to use!"
    ]);
}
?>

