<?php
// backend/api/movimentos_criar.php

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

if (empty($dados['conta_id']) || empty($dados['tipo']) || empty($dados['categoria']) || empty($dados['valor']) || empty($dados['data_movimento'])) {
    http_response_code(400);
    echo json_encode(['mensagem' => 'Todos os campos obrigatórios devem ser preenchidos.']);
    exit();
}

$utilizador_id = (int) $_SESSION['user_id'];
$conta_id      = (int) $dados['conta_id'];
$tipo          = $dados['tipo'];
$categoria     = trim($dados['categoria']);
$descricao     = isset($dados['descricao']) ? trim($dados['descricao']) : null;
$valor         = (float) $dados['valor'];
$data_mov      = $dados['data_movimento'];

// Valida tipo
if (!in_array($tipo, ['receita', 'despesa'])) {
    http_response_code(400);
    echo json_encode(['mensagem' => 'Tipo de movimento inválido.']);
    exit();
}

// Valor tem de ser > 0
if ($valor <= 0) {
    http_response_code(400);
    echo json_encode(['mensagem' => 'O valor deve ser maior que zero.']);
    exit();
}

// Verificar se a conta pertence ao utilizador
$check = $conn->prepare("SELECT id FROM contas_financeiras WHERE id = :conta_id AND utilizador_id = :uid");
$check->bindParam(':conta_id', $conta_id, PDO::PARAM_INT);
$check->bindParam(':uid', $utilizador_id, PDO::PARAM_INT);
$check->execute();

if ($check->rowCount() === 0) {
    http_response_code(404);
    echo json_encode(['mensagem' => 'Conta não encontrada para este utilizador.']);
    exit();
}

// Inserir movimento
$query = "INSERT INTO movimentos (utilizador_id, conta_id, tipo, categoria, descricao, valor, data_movimento)
          VALUES (:uid, :conta_id, :tipo, :categoria, :descricao, :valor, :data_movimento)";

try {
    $stmt = $conn->prepare($query);
    $stmt->bindParam(':uid', $utilizador_id, PDO::PARAM_INT);
    $stmt->bindParam(':conta_id', $conta_id, PDO::PARAM_INT);
    $stmt->bindParam(':tipo', $tipo);
    $stmt->bindParam(':categoria', $categoria);
    $stmt->bindParam(':descricao', $descricao);
    $stmt->bindParam(':valor', $valor);
    $stmt->bindParam(':data_movimento', $data_mov);

    if ($stmt->execute()) {
        http_response_code(201);
        echo json_encode(['mensagem' => 'Movimento registado com sucesso!']);
    } else {
        http_response_code(500);
        echo json_encode(['mensagem' => 'Erro ao registar movimento.']);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['mensagem' => 'Erro na base de dados: ' . $e->getMessage()]);
}