<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/session.php';

start_secure_session();

$csrf_token = get_csrf_token();
$is_authenticated = is_logged_in();
$user_info = get_current_user_data();

$profile_picture = null;
$email = null;

if ($is_authenticated && !empty($_SESSION['user_id'])) {
    $conn = require __DIR__ . '/db.php';
    if ($conn && !$conn->connect_error) {
        $stmt = $conn->prepare("SELECT email, profile_picture FROM users WHERE id = ? LIMIT 1");
        if ($stmt) {
            $stmt->bind_param("i", $_SESSION['user_id']);
            $stmt->execute();
            $res = $stmt->get_result();
            if ($row = $res->fetch_assoc()) {
                $profile_picture = $row['profile_picture'];
                $email = $row['email'];
            }
            $stmt->close();
        }
        $conn->close();
    }
}

echo json_encode([
    'authenticated'   => $is_authenticated,
    'user'            => $user_info ? $user_info['username'] : null,
    'email'           => $email,
    'profile_picture' => $profile_picture,
    'csrf_token'      => $csrf_token
]);
