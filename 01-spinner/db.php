<?php
// Konfigurasi Database (Sesuaikan jika user/password Anda berbeda, misal di Laragon/XAMPP defaultnya root & kosong)
$host = 'localhost';
$db   = 'spinner_db';
$user = 'root'; 
$pass = '1234';     
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    // Jika gagal koneksi, tampilkan error (untuk production, sebaiknya di-log saja)
    die("Koneksi database gagal: " . $e->getMessage());
}
?>