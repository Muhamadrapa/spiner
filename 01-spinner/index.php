<?php
require 'db.php';

// Ambil 10 riwayat pemenang terbaru dari database
$stmt = $pdo->query("SELECT nama_pemenang, waktu FROM riwayat_pemenang ORDER BY id DESC LIMIT 10");
$riwayat = $stmt->fetchAll();
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Spinner Nama Profesional</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="container">
        <header>
            <h1>🎡 Spinner Nama</h1>
            <p>Putar rodanya dan temukan pemenangnya!</p>
        </header>

        <div class="main-content">
            <!-- Bagian Kontrol Nama -->
            <div class="control-panel">
                <h3>Daftar Nama</h3>
                <div class="input-group">
                    <input type="text" id="nameInput" placeholder="Masukkan nama..." autocomplete="off">
                    <button id="addBtn" class="btn btn-primary">Tambah</button>
                </div>
                <ul id="nameList" class="name-list">
                    <!-- Daftar nama akan muncul di sini via JS -->
                </ul>
            </div>

            <!-- Bagian Roda Spinner -->
            <div class="wheel-panel">
                <div class="wheel-container">
                    <canvas id="wheelCanvas" width="500" height="500"></canvas>
                    <div class="pointer"></div>
                </div>
                <button id="spinBtn" class="btn btn-spin">PUTAR (SPIN)</button>
                <div id="winnerDisplay" class="winner-display hidden">
                    🎉 Pemenangnya: <span id="winnerName">-</span> 🎉
                </div>
            </div>
        </div>

        <!-- Bagian Riwayat Pemenang (Data dari MySQL) -->
        <div class="history-panel">
            <div class="history-header">
                <h3>🏆 Riwayat Pemenang Sementara</h3>
                <?php if (!empty($riwayat)): ?>
                    <button id="clearHistoryBtn" class="btn btn-danger">Reset Riwayat</button>
                <?php endif; ?>
            </div>
            
            <?php if (empty($riwayat)): ?>
                <p class="empty-history">Belum ada pemenang.</p>
            <?php else: ?>
                <ul class="history-list">
                    <?php foreach ($riwayat as $item): ?>
                        <li>
                            <strong><?= htmlspecialchars($item['nama_pemenang']) ?></strong>
                            <small>(<?= date('H:i:s', strtotime($item['waktu'])) ?>)</small>
                        </li>
                    <?php endforeach; ?>
                </ul>
            <?php endif; ?>
        </div>
    </div>

    <script src="script.js"></script>
</body>
</html>