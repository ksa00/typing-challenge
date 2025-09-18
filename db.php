<?php

// --- Database Connection Details ---
// Replace these with your actual database details.
$db_host = 'localhost';      // Usually 'localhost'
$db_name = 'typing_test_db'; // The name of the database you created
$db_user = 'root';           // Your database username
$db_pass = 'root';               // Your database password (leave empty if you have no password)

// --- Do Not Edit Below This Line ---

// Set DSN (Data Source Name)
$dsn = "mysql:host=$db_host;dbname=$db_name;charset=utf8mb4";

// Set PDO options
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION, // Turn on errors in the form of exceptions
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,       // Make the default fetch be an associative array
    PDO::ATTR_EMULATE_PREPARES   => false,                  // Turn off emulation mode for real prepared statements
];

try {
    // Create a new PDO instance
    $pdo = new PDO($dsn, $db_user, $db_pass, $options);
} catch (PDOException $e) {
    // If connection fails, stop the script and show an error
    throw new PDOException($e->getMessage(), (int)$e->getCode());
}

?>