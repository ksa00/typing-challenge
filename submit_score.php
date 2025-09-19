<?php
header('Content-Type: application/json');
$leaderboard_file = __DIR__ . '/leaderboard.json';

$leaderboard = json_decode(file_get_contents($leaderboard_file), true);
$input = json_decode(file_get_contents('php://input'), true);

$new_name = $input['name'];
$new_wpm = $input['wpm'];
$new_accuracy = $input['accuracy'];

$player_found = false;
foreach ($leaderboard as &$score) { // Use reference '&' to modify in place
    if ($score['player_name'] === $new_name) {
        $player_found = true;
        if ($new_wpm > $score['wpm_score']) {
            $score['wpm_score'] = $new_wpm;
            $score['accuracy'] = $new_accuracy;
        }
        break;
    }
}
unset($score); // Unset the reference

if (!$player_found) {
    $leaderboard[] = [
        'player_name' => $new_name,
        'wpm_score' => $new_wpm,
        'accuracy' => $new_accuracy
    ];
}

usort($leaderboard, function($a, $b) {
    return $b['wpm_score'] <=> $a['wpm_score'];
});

$leaderboard = array_slice($leaderboard, 0, 10);

// JSON_PRETTY_PRINT makes the file human-readable
file_put_contents($leaderboard_file, json_encode($leaderboard, JSON_PRETTY_PRINT));

echo json_encode(['success' => true]);
?>