<?php
header('Content-Type: application/json');

$leaderboard_file = __DIR__ . '/leaderboard.json';
// Simply read the leaderboard file and send its raw content.
// The browser will know it's JSON because of the header.
echo file_get_contents($leaderboard_file);
?>