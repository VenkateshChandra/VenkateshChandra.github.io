<?php
/**
 * TRENDS FOR SALE (TFS) - PROFILE UPDATE CONTROLLER
 * Handles avatar uploads, basic profile changes, and authenticated credential updates.
 */

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../common_php/session.php';
require_once __DIR__ . '/../common_php/rate_limiter.php';
start_secure_session();

if (!is_logged_in() || empty($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(["success" => false, "message" => "Please sign in to update your profile."]);
    exit();
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Method not allowed."]);
    exit();
}

// Verify CSRF
$client_csrf = $_POST["csrf_token"] ?? $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
if (!verify_csrf_token($client_csrf)) {
    http_response_code(403);
    echo json_encode(["success" => false, "message" => "Security token invalid or expired. Please refresh the page."]);
    exit();
}

$conn = require __DIR__ . '/../common_php/db.php';
$userId = (int)$_SESSION['user_id'];
$action = trim($_POST['action'] ?? 'all');

// Retrieve existing user record
$userStmt = $conn->prepare("SELECT id, username, password, email, profile_picture FROM users WHERE id = ? LIMIT 1");
$userStmt->bind_param("i", $userId);
$userStmt->execute();
$userResult = $userStmt->get_result();
$currentUser = $userResult->fetch_assoc();
$userStmt->close();

if (!$currentUser) {
    $conn->close();
    http_response_code(404);
    echo json_encode(["success" => false, "message" => "User account not found."]);
    exit();
}

// ---------------------------------------------------------------------
// 1. Handle Profile Picture Upload
// ---------------------------------------------------------------------
$newAvatarPath = null;
if (!empty($_FILES['avatarFile']) && $_FILES['avatarFile']['error'] === UPLOAD_ERR_OK) {
    $fileTmp  = $_FILES['avatarFile']['tmp_name'];
    $fileSize = $_FILES['avatarFile']['size'];

    // Maximum 4MB image
    if ($fileSize > 4 * 1024 * 1024) {
        $conn->close();
        echo json_encode(["success" => false, "message" => "Profile picture must be under 4MB."]);
        exit();
    }

    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mime  = finfo_file($finfo, $fileTmp);
    finfo_close($finfo);

    $allowedMimes = [
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/webp' => 'webp',
        'image/gif'  => 'gif'
    ];

    if (!isset($allowedMimes[$mime])) {
        $conn->close();
        echo json_encode(["success" => false, "message" => "Invalid image format. Allowed: JPG, PNG, WEBP, GIF."]);
        exit();
    }

    $ext = $allowedMimes[$mime];
    $uploadDir = __DIR__ . '/../uploads/avatars/';
    if (!is_dir($uploadDir)) {
        @mkdir($uploadDir, 0755, true);
    }

    $fileName = 'avatar_' . $userId . '_' . time() . '.' . $ext;
    $targetPath = $uploadDir . $fileName;

    if (move_uploaded_file($fileTmp, $targetPath)) {
        $newAvatarPath = '../uploads/avatars/' . $fileName;

        // Update database with new avatar path
        $avStmt = $conn->prepare("UPDATE users SET profile_picture = ? WHERE id = ?");
        if ($avStmt) {
            $avStmt->bind_param("si", $newAvatarPath, $userId);
            $avStmt->execute();
            $avStmt->close();
        }

        if ($action === 'avatar') {
            $conn->close();
            echo json_encode([
                "success" => true,
                "message" => "Profile picture updated successfully!",
                "avatarUrl" => $newAvatarPath
            ]);
            exit();
        }
    }
}

// ---------------------------------------------------------------------
// 2. Handle Basic Personal Info Update
// ---------------------------------------------------------------------
if ($action === 'basic' || $action === 'all') {
    $firstName    = trim($_POST["firstName"] ?? "");
    $lastName     = trim($_POST["lastName"] ?? "");
    $mobileNumber = trim($_POST["mobileNumber"] ?? "");
    $dateOfBirth  = trim($_POST["dateOfBirth"] ?? "");

    // Truncate names to safe bounds
    $firstName = mb_substr($firstName, 0, 50, 'UTF-8');
    $lastName  = mb_substr($lastName, 0, 50, 'UTF-8');

    if (!empty($mobileNumber) && !preg_match('/^[0-9+\s\-()]{7,20}$/', $mobileNumber)) {
        $conn->close();
        echo json_encode(["success" => false, "message" => "Please enter a valid phone number."]);
        exit();
    }

    if (!empty($dateOfBirth) && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $dateOfBirth)) {
        $conn->close();
        echo json_encode(["success" => false, "message" => "Invalid date of birth format."]);
        exit();
    }

    $basicStmt = $conn->prepare("UPDATE users SET first_name = ?, last_name = ?, mobile_number = ?, date_of_birth = ? WHERE id = ?");
    if ($basicStmt) {
        $basicStmt->bind_param("ssssi", $firstName, $lastName, $mobileNumber, $dateOfBirth, $userId);
        $basicStmt->execute();
        $basicStmt->close();
    }

    if ($action === 'basic') {
        $conn->close();
        echo json_encode([
            "success" => true,
            "message" => "Personal information updated successfully!"
        ]);
        exit();
    }
}

// ---------------------------------------------------------------------
// 3. Handle Authenticated Login Credentials Update
// ---------------------------------------------------------------------
if ($action === 'login') {
    $currentPassword = $_POST["currentPassword"] ?? "";
    $newUsername     = trim($_POST["username"] ?? "");
    $newEmail        = strtolower(trim($_POST["email"] ?? ""));
    $newPassword     = $_POST["newPassword"] ?? "";
    $confirmPassword = $_POST["confirmPassword"] ?? "";

    // Require current password for authentication
    if (empty($currentPassword)) {
        $conn->close();
        echo json_encode(["success" => false, "message" => "Current password is required to update login credentials."]);
        exit();
    }

    // Verify current password against stored hash
    if (!password_verify($currentPassword, $currentUser['password'])) {
        $conn->close();
        echo json_encode(["success" => false, "message" => "Authentication failed: Current password is incorrect."]);
        exit();
    }

    // Validate new username if changed
    if (!empty($newUsername) && $newUsername !== $currentUser['username']) {
        if (!preg_match('/^[a-zA-Z0-9_]{3,30}$/', $newUsername)) {
            $conn->close();
            echo json_encode(["success" => false, "message" => "Username must be 3-30 characters long and contain only letters, numbers, and underscores."]);
            exit();
        }

        // Check availability
        $chk = $conn->prepare("SELECT id FROM users WHERE username = ? AND id != ? LIMIT 1");
        $chk->bind_param("si", $newUsername, $userId);
        $chk->execute();
        $chkRes = $chk->get_result();
        if ($chkRes->num_rows > 0) {
            $chk->close();
            $conn->close();
            echo json_encode(["success" => false, "message" => "The username '{$newUsername}' is already taken."]);
            exit();
        }
        $chk->close();
    } else {
        $newUsername = $currentUser['username'];
    }

    // Validate new email if changed
    if (!empty($newEmail) && $newEmail !== strtolower($currentUser['email'] ?? '')) {
        if (!filter_var($newEmail, FILTER_VALIDATE_EMAIL)) {
            $conn->close();
            echo json_encode(["success" => false, "message" => "Please enter a valid email address."]);
            exit();
        }

        $chkMail = $conn->prepare("SELECT id FROM users WHERE email = ? AND id != ? LIMIT 1");
        $chkMail->bind_param("si", $newEmail, $userId);
        $chkMail->execute();
        $chkRes = $chkMail->get_result();
        if ($chkRes->num_rows > 0) {
            $chkMail->close();
            $conn->close();
            echo json_encode(["success" => false, "message" => "The email '{$newEmail}' is already registered to another account."]);
            exit();
        }
        $chkMail->close();
    } else {
        $newEmail = $currentUser['email'];
    }

    // Determine password update
    $passwordToStore = $currentUser['password'];
    if (!empty($newPassword)) {
        if (strlen($newPassword) < 8 || strlen($newPassword) > 128) {
            $conn->close();
            echo json_encode(["success" => false, "message" => "New password must be between 8 and 128 characters long."]);
            exit();
        }

        if ($newPassword !== $confirmPassword) {
            $conn->close();
            echo json_encode(["success" => false, "message" => "New password and confirmation do not match."]);
            exit();
        }

        $passwordToStore = password_hash($newPassword, PASSWORD_DEFAULT);
    }

    // Apply updates
    $upStmt = $conn->prepare("UPDATE users SET username = ?, email = ?, password = ? WHERE id = ?");
    if (!$upStmt) {
        $conn->close();
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Failed to prepare update statement."]);
        exit();
    }

    $upStmt->bind_param("sssi", $newUsername, $newEmail, $passwordToStore, $userId);
    if ($upStmt->execute()) {
        $_SESSION['username'] = $newUsername;
        $upStmt->close();
        $conn->close();
        echo json_encode([
            "success"  => true,
            "message"  => "Login credentials updated successfully!",
            "username" => $newUsername
        ]);
        exit();
    } else {
        $upStmt->close();
        $conn->close();
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Database update failed."]);
        exit();
    }
}

$conn->close();
echo json_encode([
    "success"   => true,
    "message"   => "Profile updated successfully!",
    "avatarUrl" => $newAvatarPath
]);
?>

