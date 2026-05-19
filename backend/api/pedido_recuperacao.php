<?php
// backend/api/pedido_recuperacao.php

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

if (empty($dados['email'])) {
    http_response_code(400);
    echo json_encode(['mensagem' => 'O email é obrigatório.']);
    exit();
}

$email = trim($dados['email']);

// 1. Verificar se existe utilizador com este email
$query = "SELECT id FROM utilizadores WHERE email = :email LIMIT 1";
$stmt = $conn->prepare($query);
$stmt->bindParam(':email', $email);
$stmt->execute();

if ($stmt->rowCount() === 0) {
    // Por segurança, devolvemos sempre a mesma mensagem
    http_response_code(200);
    echo json_encode([
        'mensagem' => 'Se este email estiver registado, será possível redefinir a senha.',
        'link_recuperacao' => null
    ]);
    exit();
}

$utilizador = $stmt->fetch(PDO::FETCH_ASSOC);
$utilizador_id = (int) $utilizador['id'];

// 2. Gerar token e guardar
$token = bin2hex(random_bytes(32)); // 64 chars
$expira_em = date('Y-m-d H:i:s', time() + 3600); // +1 hora

try {
    // Apagar tokens antigos deste utilizador
    $del = $conn->prepare("DELETE FROM tokens_recuperacao WHERE utilizador_id = :uid");
    $del->bindParam(':uid', $utilizador_id, PDO::PARAM_INT);
    $del->execute();

    $ins = $conn->prepare("INSERT INTO tokens_recuperacao (utilizador_id, token, expira_em) 
                           VALUES (:uid, :token, :expira)");
    $ins->bindParam(':uid', $utilizador_id, PDO::PARAM_INT);
    $ins->bindParam(':token', $token);
    $ins->bindParam(':expira', $expira_em);
    $ins->execute();

    // Link de recuperação (num sistema real seria enviado por email)
    $link_recuperacao = "http://localhost/gestao_financeira/frontend/redefinir_senha.html?token=" . $token;

    http_response_code(200);
    echo json_encode([
        'mensagem' => 'Se este email estiver registado, será possível redefinir a senha.',
        'link_recuperacao' => $link_recuperacao
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['mensagem' => 'Erro ao criar pedido de recuperação.']);
}