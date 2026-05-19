<?php
// backend/api/contas_listar.php

require_once '../config/db.php';
session_start();

// Apenas utilizadores autenticados
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['mensagem' => 'Acesso não autorizado.']);
    exit();
}

$utilizador_id = (int) $_SESSION['user_id'];

$query = "SELECT id, nome_conta, tipo_conta, moeda, saldo_inicial, data_criacao
          FROM contas_financeiras
          WHERE utilizador_id = :uid
          ORDER BY data_criacao DESC";

$stmt = $conn->prepare($query);
$stmt->bindParam(':uid', $utilizador_id, PDO::PARAM_INT);
$stmt->execute();

$contas = $stmt->fetchAll(PDO::FETCH_ASSOC);

http_response_code(200);
echo json_encode($contas);