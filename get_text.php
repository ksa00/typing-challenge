<?php
header('Content-Type: application/json');

$json_file = __DIR__ . '/texts.json';
$data = json_decode(file_get_contents($json_file), true);

$random_paragraph = $data['paragraphs'][array_rand($data['paragraphs'])];

echo json_encode(['text' => $random_paragraph]);
?>