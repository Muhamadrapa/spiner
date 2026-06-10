<?php
header('Content-Type: application/json');
require 'db.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $winner = isset($_POST['winner']) ? trim($_POST['winner']) : '';
    
    if (empty($winner)) {
        echo json_encode(['status' => 'error', 'message' => 'Nama pemenang kosong']);
        exit;
    }

    try {
        // Gunakan Prepared Statement untuk mencegah SQL Injection
        $stmt = $pdo->prepare("INSERT INTO riwayat_pemenang (nama_pemenang) VALUES (?)");
        $stmt->execute([$winner]);
        
        echo json_encode(['status' => 'success', 'message' => 'Pemenang berhasil disimpan']);
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => 'Gagal menyimpan ke database']);
    }
} else {
    echo json_encode(['status' => 'error', 'message' => 'Metode request tidak valid']);
}
?>