<?php
// backend/api/contas_apagar.php

require_once '../config/db.php';
session_start();

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['mensagem' => 'Acesso não autorizado.']);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['mensagem' => 'Método não permitido']);
    exit();
}

$dados = json_decode(file_get_contents("php://input"), true);

if (empty($dados['id'])) {
    http_response_code(400);
    echo json_encode(['mensagem' => 'ID da conta é obrigatório.']);
    exit();
}

$utilizador_id = (int) $_SESSION['user_id'];
$id            = (int) $dados['id'];

// Apaga apenas se a conta pertencer ao utilizador
$query = "DELETE FROM contas_financeiras WHERE id = :id AND utilizador_id = :uid";

try {
    $stmt = $conn->prepare($query);
    $stmt->bindParam(':id', $id, PDO::PARAM_INT);
    $stmt->bindParam(':uid', $utilizador_id, PDO::PARAM_INT);
    $stmt->execute();

    if ($stmt->rowCount() > 0) {
        http_response_code(200);
        echo json_encode(['mensagem' => 'Conta apagada com sucesso.']);
    } else {
        http_response_code(404);
        echo json_encode(['mensagem' => 'Conta não encontrada.']);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['mensagem' => 'Erro na base de dados: ' . $e->getMessage()]);
}