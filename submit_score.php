<?php
require_once 'db.php';

header('Content-Type: application/json');

// Default response
$response = ['success' => false, 'message' => 'Invalid request.'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $json_data = file_get_contents('php://input');
    $data = json_decode($json_data);

    if (isset($data->name) && isset($data->wpm) && isset($data->accuracy)) {
        $name = trim($data->name);
        $wpm = (int)$data->wpm;
        $accuracy = (int)$data->accuracy;

        if (!empty($name) && $wpm >= 0 && $accuracy >= 0) {
            try {
                // Step 1: Check if the player already exists.
                $sql_check = "SELECT wpm_score FROM leaderboard WHERE player_name = ?";
                $stmt_check = $pdo->prepare($sql_check);
                $stmt_check->execute([$name]);
                $existing_score = $stmt_check->fetchColumn();

                if ($existing_score === false) {
                    // Step 2a: Player does not exist, so INSERT a new record.
                    $sql_insert = "INSERT INTO leaderboard (player_name, wpm_score, accuracy) VALUES (?, ?, ?)";
                    $stmt_insert = $pdo->prepare($sql_insert);
                    $stmt_insert->execute([$name, $wpm, $accuracy]);
                    $response = ['success' => true, 'message' => 'New high score saved!'];
                } else {
                    // Step 2b: Player exists, compare scores.
                    if ($wpm > $existing_score) {
                        // New score is better, so UPDATE the existing record.
                        $sql_update = "UPDATE leaderboard SET wpm_score = ?, accuracy = ? WHERE player_name = ?";
                        $stmt_update = $pdo->prepare($sql_update);
                        $stmt_update->execute([$wpm, $accuracy, $name]);
                        $response = ['success' => true, 'message' => 'Congratulations, new high score!'];
                    } else {
                        // New score is not better, do nothing.
                        $response = ['success' => false, 'message' => 'Your previous high score of ' . $existing_score . ' WPM is better.'];
                    }
                }
            } catch (PDOException $e) {
                http_response_code(500);
                $response = ['success' => false, 'message' => 'Database error: ' . $e->getMessage()];
            }
        }
    }
}

echo json_encode($response);
?>