<?php
/**
 * TRENDS FOR SALE (TFS) - PROFILE DATA PROVIDER
 * Returns authenticated user details and profile picture securely.
 */

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../common_php/session.php';
start_secure_session();

if (!is_logged_in() || empty($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "message" => "Please sign in to access your profile."
    ]);
    exit();
}

$conn = require __DIR__ . '/../common_php/db.php';
$userId = (int)$_SESSION['user_id'];

$stmt = $conn->prepare("SELECT id, username, first_name, last_name, email, email_verified, profile_picture, mobile_number, date_of_birth, created_at FROM users WHERE id = ? LIMIT 1");
if (!$stmt) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Database query error."]);
    exit();
}

$stmt->bind_param("i", $userId);
$stmt->execute();
$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
    $stmt->close();
    $conn->close();

    $cleanDob = ($row['date_of_birth'] === '0000-00-00') ? '' : ($row['date_of_birth'] ?? '');

    echo json_encode([
        "success" => true,
        "user" => [
            "id"             => (int)$row['id'],
            "username"       => htmlspecialchars($row['username'], ENT_QUOTES, 'UTF-8'),
            "firstName"      => htmlspecialchars($row['first_name'] ?? '', ENT_QUOTES, 'UTF-8'),
            "lastName"       => htmlspecialchars($row['last_name'] ?? '', ENT_QUOTES, 'UTF-8'),
            "email"          => htmlspecialchars($row['email'] ?? '', ENT_QUOTES, 'UTF-8'),
            "emailVerified"  => (bool)$row['email_verified'],
            "profilePicture" => htmlspecialchars($row['profile_picture'] ?? '', ENT_QUOTES, 'UTF-8'),
            "mobileNumber"   => htmlspecialchars($row['mobile_number'] ?? '', ENT_QUOTES, 'UTF-8'),
            "dateOfBirth"    => $cleanDob,
            "createdAt"      => $row['created_at']
        ]
    ]);
} else {
    $stmt->close();
    $conn->close();
    http_response_code(404);
    echo json_encode(["success" => false, "message" => "User account not found."]);
}
?>

