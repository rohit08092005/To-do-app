<?php
// php/connect.php
// Database configuration
$host     = "localhost";
$user     = "root";
$password = "";           // XAMPP default: no password
$database = "todo_db";

// Create connection
$conn = mysqli_connect($host, $user, $password, $database);

// Check connection
if (!$conn) {
    die(json_encode([
        "success" => false,
        "message" => "Connection failed: " . mysqli_connect_error()
    ]));
}

// Set charset to UTF-8
mysqli_set_charset($conn, "utf8");
?>