<?php
// backend/api/contas_atualizar.php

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

if (empty($dados['id']) || empty($dados['nome_conta'])) {
    http_response_code(400);
    echo json_encode(['mensagem' => 'ID e nome da conta são obrigatórios.']);
    exit();
}

$utilizador_id = (int) $_SESSION['user_id'];
$id            = (int) $dados['id'];
$nome_conta    = trim($dados['nome_conta']);
$tipo_conta    = !empty($dados['tipo_conta']) ? $dados['tipo_conta'] : 'outro';
$moeda         = !empty($dados['moeda']) ? strtoupper(substr($dados['moeda'], 0, 3)) : 'EUR';
$saldo_inicial = isset($dados['saldo_inicial']) ? (float) $dados['saldo_inicial'] : 0.0;

// Valida tipo_conta
$tipos_validos = ['carteira', 'conta_corrente', 'poupanca', 'cartao_credito', 'outro'];
if (!in_array($tipo_conta, $tipos_validos)) {
    $tipo_conta = 'outro';
}

// Verificar se a conta pertence ao utilizador
$check = $conn->prepare("SELECT id FROM contas_financeiras WHERE id = :id AND utilizador_id = :uid");
$check->bindParam(':id', $id, PDO::PARAM_INT);
$check->bindParam(':uid', $utilizador_id, PDO::PARAM_INT);
$check->execute();

if ($check->rowCount() === 0) {
    http_response_code(404);
    echo json_encode(['mensagem' => 'Conta não encontrada.']);
    exit();
}

// Atualizar, incluindo saldo_inicial
$query = "UPDATE contas_financeiras
          SET nome_conta = :nome,
              tipo_conta = :tipo,
              moeda = :moeda,
              saldo_inicial = :saldo
          WHERE id = :id AND utilizador_id = :uid";

try {
    $stmt = $conn->prepare($query);
    $stmt->bindParam(':nome', $nome_conta);
    $stmt->bindParam(':tipo', $tipo_conta);
    $stmt->bindParam(':moeda', $moeda);
    $stmt->bindParam(':saldo', $saldo_inicial);
    $stmt->bindParam(':id', $id, PDO::PARAM_INT);
    $stmt->bindParam(':uid', $utilizador_id, PDO::PARAM_INT);

    if ($stmt->execute()) {
        http_response_code(200);
        echo json_encode(['mensagem' => 'Conta atualizada com sucesso!']);
    } else {
        http_response_code(500);
        echo json_encode(['mensagem' => 'Erro ao atualizar conta.']);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['mensagem' => 'Erro na base de dados: ' . $e->getMessage()]);
}