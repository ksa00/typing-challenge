<?php
header('Content-Type: application/json');

$leaderboard_file = __DIR__ . '/leaderboard.json';

echo file_get_contents($leaderboard_file);
?>