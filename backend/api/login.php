<?php
// backend/api/login.php

require_once '../config/db.php';
session_start();

// Só aceita POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['mensagem' => 'Método não permitido']);
    exit();
}

// Lê JSON do corpo
$dados = json_decode(file_get_contents("php://input"), true);

if (empty($dados['email']) || empty($dados['senha'])) {
    http_response_code(400);
    echo json_encode(['mensagem' => 'Email e senha são obrigatórios']);
    exit();
}

$email = trim($dados['email']);
$senha = $dados['senha'];

$query = "SELECT * FROM utilizadores WHERE email = :email LIMIT 1";

try {
    $stmt = $conn->prepare($query);
    $stmt->bindParam(':email', $email);
    $stmt->execute();

    if ($stmt->rowCount() === 0) {
        http_response_code(401);
        echo json_encode(['mensagem' => 'Email ou senha incorretos.']);
        exit();
    }

    $utilizador = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!password_verify($senha, $utilizador['senha_hash'])) {
        http_response_code(401);
        echo json_encode(['mensagem' => 'Email ou senha incorretos.']);
        exit();
    }

    // Login ok → guardar na sessão
    $_SESSION['user_id']   = $utilizador['id'];
    $_SESSION['user_nome'] = $utilizador['nome_utilizador'];
    $_SESSION['user_tipo'] = $utilizador['tipo_utilizador'];

    http_response_code(200);
    echo json_encode([
        'mensagem' => 'Login bem-sucedido!',
        'user' => [
            'id'   => $utilizador['id'],
            'nome' => $utilizador['nome_utilizador'],
            'tipo' => $utilizador['tipo_utilizador']
        ]
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['mensagem' => 'Erro na base de dados: ' . $e->getMessage()]);
}