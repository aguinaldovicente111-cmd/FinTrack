<?php
// backend/config/db.php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

$host = 'localhost';
$db_name = 'finance_db';
$username = 'root'; // padrão XAMPP
$password = '';     // padrão XAMPP (vazio)

try {
    $conn = new PDO("mysql:host=$host;dbname=$db_name;charset=utf8", $username, $password);
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(['mensagem' => 'Erro de conexão com a base de dados: ' . $e->getMessage()]);
    exit();
}