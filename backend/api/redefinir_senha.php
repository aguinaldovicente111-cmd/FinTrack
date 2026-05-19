<?php
// backend/api/redefinir_senha.php

require_once '../config/db.php';
session_start();

header("Content-Type: application/json");

// Só POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['mensagem' => 'Método não permitido.']);
    exit();
}

$dados = json_decode(file_get_contents("php://input"), true);

if (empty($dados['token']) || empty($dados['senha'])) {
    http_response_code(400);
    echo json_encode(['mensagem' => 'Token e nova senha são obrigatórios.']);
    exit();
}

$token = trim($dados['token']);
$nova_senha = $dados['senha'];

if (strlen($nova_senha) < 4) {
    http_response_code(400);
    echo json_encode(['mensagem' => 'A senha deve ter pelo menos 4 caracteres.']);
    exit();
}

// 1. Verificar token
$query = "SELECT utilizador_id, expira_em 
          FROM tokens_recuperacao 
          WHERE token = :token 
          LIMIT 1";
$stmt = $conn->prepare($query);
$stmt->bindParam(':token', $token);
$stmt->execute();

if ($stmt->rowCount() === 0) {
    http_response_code(400);
    echo json_encode(['mensagem' => 'Token inválido ou já utilizado.']);
    exit();
}

$registro = $stmt->fetch(PDO::FETCH_ASSOC);
$utilizador_id = (int) $registro['utilizador_id'];
$expira_em = $registro['expira_em'];

// 2. Verificar se expirou
if (strtotime($expira_em) < time()) {
    $del = $conn->prepare("DELETE FROM tokens_recuperacao WHERE token = :token");
    $del->bindParam(':token', $token);
    $del->execute();

    http_response_code(400);
    echo json_encode(['mensagem' => 'Token expirado. Faça um novo pedido de recuperação.']);
    exit();
}

// 3. Atualizar senha do utilizador
$senha_hash = password_hash($nova_senha, PASSWORD_DEFAULT);

try {
    $upd = $conn->prepare("UPDATE utilizadores SET senha_hash = :hash WHERE id = :uid");
    $upd->bindParam(':hash', $senha_hash);
    $upd->bindParam(':uid', $utilizador_id, PDO::PARAM_INT);
    $upd->execute();

    // 4. Apagar tokens deste utilizador
    $delAll = $conn->prepare("DELETE FROM tokens_recuperacao WHERE utilizador_id = :uid");
    $delAll->bindParam(':uid', $utilizador_id, PDO::PARAM_INT);
    $delAll->execute();

    http_response_code(200);
    echo json_encode(['mensagem' => 'Senha atualizada com sucesso! Já pode fazer login com a nova senha.']);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['mensagem' => 'Erro ao atualizar a senha.']);
}