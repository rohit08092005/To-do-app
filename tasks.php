<?php

// Allow requests from same origin (XAMPP localhost)
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type");

require_once "connect.php";

// Get the HTTP method
$method = $_SERVER["REQUEST_METHOD"];

// Handle preflight OPTIONS request
if ($method === "OPTIONS") {
    http_response_code(200);
    exit();
}


// READ — Get all tasks
// GET 

if ($method === "GET") {
    $sql    = "SELECT * FROM tasks ORDER BY created_at DESC";
    $result = mysqli_query($conn, $sql);

    $tasks = [];
    while ($row = mysqli_fetch_assoc($result)) {
        $tasks[] = $row;
    }

    echo json_encode(["success" => true, "tasks" => $tasks]);
}

// ─────────────────────────────────────────────
// CREATE — Add a new task
// POST /php/tasks.php
// Body: { title, description }
// ─────────────────────────────────────────────
elseif ($method === "POST") {
    $data        = json_decode(file_get_contents("php://input"), true);
    $title       = mysqli_real_escape_string($conn, trim($data["title"] ?? ""));
    $description = mysqli_real_escape_string($conn, trim($data["description"] ?? ""));

    if (empty($title)) {
        echo json_encode(["success" => false, "message" => "Title is required"]);
        exit();
    }

    $sql    = "INSERT INTO tasks (title, description) VALUES ('$title', '$description')";
    $result = mysqli_query($conn, $sql);

    if ($result) {
        $id = mysqli_insert_id($conn);
        echo json_encode([
            "success" => true,
            "message" => "Task created successfully",
            "id"      => $id
        ]);
    } else {
        echo json_encode(["success" => false, "message" => "Failed to create task"]);
    }
}

// ─────────────────────────────────────────────
// UPDATE — Edit task or toggle status
// PUT /php/tasks.php
// Body: { id, title, description, status }
// ─────────────────────────────────────────────
elseif ($method === "PUT") {
    $data        = json_decode(file_get_contents("php://input"), true);
    $id          = intval($data["id"] ?? 0);
    $title       = mysqli_real_escape_string($conn, trim($data["title"] ?? ""));
    $description = mysqli_real_escape_string($conn, trim($data["description"] ?? ""));
    $status      = in_array($data["status"] ?? "", ["pending", "completed"]) ? $data["status"] : "pending";

    if ($id === 0) {
        echo json_encode(["success" => false, "message" => "Invalid task ID"]);
        exit();
    }

    if (empty($title)) {
        echo json_encode(["success" => false, "message" => "Title is required"]);
        exit();
    }

    $sql    = "UPDATE tasks SET title='$title', description='$description', status='$status' WHERE id=$id";
    $result = mysqli_query($conn, $sql);

    if ($result) {
        echo json_encode(["success" => true, "message" => "Task updated successfully"]);
    } else {
        echo json_encode(["success" => false, "message" => "Failed to update task"]);
    }
}

// ─────────────────────────────────────────────
// DELETE — Remove a task
// DELETE /php/tasks.php
// Body: { id }
// ─────────────────────────────────────────────
elseif ($method === "DELETE") {
    $data   = json_decode(file_get_contents("php://input"), true);
    $id     = intval($data["id"] ?? 0);

    if ($id === 0) {
        echo json_encode(["success" => false, "message" => "Invalid task ID"]);
        exit();
    }

    $sql    = "DELETE FROM tasks WHERE id=$id";
    $result = mysqli_query($conn, $sql);

    if ($result) {
        echo json_encode(["success" => true, "message" => "Task deleted successfully"]);
    } else {
        echo json_encode(["success" => false, "message" => "Failed to delete task"]);
    }
}

else {
    echo json_encode(["success" => false, "message" => "Method not allowed"]);
}

mysqli_close($conn);
?>