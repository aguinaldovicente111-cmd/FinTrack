<?php
// backend/api/contas_criar.php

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

if (empty($dados['nome_conta'])) {
    http_response_code(400);
    echo json_encode(['mensagem' => 'O nome da conta é obrigatório.']);
    exit();
}

$utilizador_id = (int) $_SESSION['user_id'];
$nome_conta    = trim($dados['nome_conta']);
$tipo_conta    = !empty($dados['tipo_conta']) ? $dados['tipo_conta'] : 'outro';
$moeda         = !empty($dados['moeda']) ? strtoupper(substr($dados['moeda'], 0, 3)) : 'EUR';
$saldo_inicial = isset($dados['saldo_inicial']) ? (float) $dados['saldo_inicial'] : 0;

// Valida tipo_conta
$tipos_validos = ['carteira', 'conta_corrente', 'poupanca', 'cartao_credito', 'outro'];
if (!in_array($tipo_conta, $tipos_validos)) {
    $tipo_conta = 'outro';
}

$query = "INSERT INTO contas_financeiras (utilizador_id, nome_conta, tipo_conta, moeda, saldo_inicial)
          VALUES (:uid, :nome, :tipo, :moeda, :saldo)";

try {
    $stmt = $conn->prepare($query);
    $stmt->bindParam(':uid', $utilizador_id, PDO::PARAM_INT);
    $stmt->bindParam(':nome', $nome_conta);
    $stmt->bindParam(':tipo', $tipo_conta);
    $stmt->bindParam(':moeda', $moeda);
    $stmt->bindParam(':saldo', $saldo_inicial);

    if ($stmt->execute()) {
        http_response_code(201);
        echo json_encode(['mensagem' => 'Conta criada com sucesso!']);
    } else {
        http_response_code(500);
        echo json_encode(['mensagem' => 'Erro ao criar conta.']);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['mensagem' => 'Erro na base de dados: ' . $e->getMessage()]);
}