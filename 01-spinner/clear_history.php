<?php
header('Content-Type: application/json');
require 'db.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        // Hapus semua data di tabel riwayat
        $stmt = $pdo->prepare("TRUNCATE TABLE riwayat_pemenang");
        $stmt->execute();
        
        echo json_encode(['status' => 'success', 'message' => 'Riwayat berhasil direset']);
    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => 'Gagal mereset riwayat']);
    }
} else {
    echo json_encode(['status' => 'error', 'message' => 'Metode request tidak valid']);
}
?>  