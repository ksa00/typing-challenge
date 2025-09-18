<?php
require_once 'db.php';

try {
    $sql = "SELECT player_name, wpm_score, accuracy FROM leaderboard ORDER BY wpm_score DESC LIMIT 10";
    $stmt = $pdo->query($sql);
    $scores = $stmt->fetchAll();

    header('Content-Type: application/json');
    echo json_encode($scores);
} catch (PDOException $e) {
    header('Content-Type: application/json');
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>