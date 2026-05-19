<?php
// backend/api/registar.php

require_once '../config/db.php';

// Só aceita POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['mensagem' => 'Método não permitido']);
    exit();
}

// Lê o JSON do corpo do pedido
$dados = json_decode(file_get_contents("php://input"), true);

if (empty($dados['nome_utilizador']) || empty($dados['email']) || empty($dados['senha'])) {
    http_response_code(400);
    echo json_encode(['mensagem' => 'Todos os campos são obrigatórios']);
    exit();
}

$nome_utilizador = trim($dados['nome_utilizador']);
$email = trim($dados['email']);
$senha = $dados['senha'];

// Validação básica
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['mensagem' => 'Email inválido']);
    exit();
}

if (strlen($senha) < 4) {
    http_response_code(400);
    echo json_encode(['mensagem' => 'A senha deve ter pelo menos 4 caracteres']);
    exit();
}

// Hash da senha
$senha_hash = password_hash($senha, PASSWORD_DEFAULT);

// Query de inserção
$query = "INSERT INTO utilizadores (nome_utilizador, email, senha_hash) 
          VALUES (:nome, :email, :senha)";

try {
    $stmt = $conn->prepare($query);
    $stmt->bindParam(':nome', $nome_utilizador);
    $stmt->bindParam(':email', $email);
    $stmt->bindParam(':senha', $senha_hash);

    if ($stmt->execute()) {
        http_response_code(201);
        echo json_encode(['mensagem' => 'Utilizador registado com sucesso!']);
    } else {
        http_response_code(500);
        echo json_encode(['mensagem' => 'Ocorreu um erro ao registar o utilizador.']);
    }

} catch (PDOException $e) {
    // 1062 = entrada duplicada (unique)
    if ($e->errorInfo[1] == 1062) {
        http_response_code(409);
        echo json_encode(['mensagem' => 'Email ou nome de utilizador já existem.']);
    } else {
        http_response_code(500);
        echo json_encode(['mensagem' => 'Erro na base de dados: ' . $e->getMessage()]);
    }
}