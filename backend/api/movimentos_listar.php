<?php
// backend/api/movimentos_listar.php

require_once '../config/db.php';
session_start();

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['mensagem' => 'Acesso não autorizado.']);
    exit();
}

$utilizador_id = (int) $_SESSION['user_id'];

// Parâmetro opcional para filtrar por conta
$conta_id = isset($_GET['conta_id']) ? (int) $_GET['conta_id'] : 0;

$sql = "SELECT 
            m.id,
            m.data_movimento,
            m.tipo,
            m.categoria,
            m.descricao,
            m.valor,
            c.nome_conta,
            c.moeda
        FROM movimentos m
        JOIN contas_financeiras c ON m.conta_id = c.id
        WHERE m.utilizador_id = :uid";

if ($conta_id > 0) {
    $sql .= " AND m.conta_id = :conta_id";
}

$sql .= " ORDER BY m.data_movimento DESC, m.id DESC
          LIMIT 50";

$stmt = $conn->prepare($sql);
$stmt->bindParam(':uid', $utilizador_id, PDO::PARAM_INT);

if ($conta_id > 0) {
    $stmt->bindParam(':conta_id', $conta_id, PDO::PARAM_INT);
}

$stmt->execute();
$movimentos = $stmt->fetchAll(PDO::FETCH_ASSOC);

http_response_code(200);
echo json_encode($movimentos);