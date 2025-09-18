<?php
require_once 'db.php';

try {
    // Fetch ONE random long text entry from the database.
    $stmt = $pdo->query("SELECT content FROM texts ORDER BY RAND() LIMIT 1");
    $long_text = $stmt->fetchColumn();

    if (!$long_text) {
        $long_text = 'Error: No text found in the database. Please insert content into the "texts" table.';
    }
    
    // Send the entire text block back as JSON.
    header('Content-Type: application/json');
    echo json_encode(['text' => $long_text]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>