<?php
// backend/api/admin_utilizadores.php

require_once '../config/db.php';
session_start();

// Verificar se está logado e se é admin
if (!isset($_SESSION['user_id']) || $_SESSION['user_tipo'] !== 'admin') {
    http_response_code(403);
    echo json_encode(['mensagem' => 'Acesso negado. Apenas administradores podem aceder.']);
    exit();
}

$metodo = $_SERVER['REQUEST_METHOD'];

if ($metodo === 'GET') {
    // Listar todos os utilizadores
    $query = "SELECT id, nome_utilizador, email, tipo_utilizador, data_registo
              FROM utilizadores
              ORDER BY data_registo DESC";

    $stmt = $conn->prepare($query);
    $stmt->execute();
    $utilizadores = $stmt->fetchAll(PDO::FETCH_ASSOC);

    http_response_code(200);
    echo json_encode($utilizadores);
    exit();

} elseif ($metodo === 'POST') {
    // Atualizar tipo de utilizador
    $dados = json_decode(file_get_contents("php://input"), true);

    if (empty($dados['id']) || empty($dados['novo_tipo'])) {
        http_response_code(400);
        echo json_encode(['mensagem' => 'Dados incompletos.']);
        exit();
    }

    $id = (int) $dados['id'];
    $novo_tipo = $dados['novo_tipo'];

    if (!in_array($novo_tipo, ['normal', 'admin'])) {
        http_response_code(400);
        echo json_encode(['mensagem' => 'Tipo de utilizador inválido.']);
        exit();
    }

    // Opcional: impedir que o admin se remova a si mesmo
    if ($id === (int) $_SESSION['user_id'] && $novo_tipo === 'normal') {
        http_response_code(400);
        echo json_encode(['mensagem' => 'Não pode remover a si próprio como administrador.']);
        exit();
    }

    $query = "UPDATE utilizadores SET tipo_utilizador = :tipo WHERE id = :id";
    $stmt = $conn->prepare($query);
    $stmt->bindParam(':tipo', $novo_tipo);
    $stmt->bindParam(':id', $id, PDO::PARAM_INT);

    if ($stmt->execute()) {
        http_response_code(200);
        echo json_encode(['mensagem' => 'Tipo de utilizador atualizado com sucesso.']);
    } else {
        http_response_code(500);
        echo json_encode(['mensagem' => 'Erro ao atualizar tipo de utilizador.']);
    }
    exit();

} else {
    http_response_code(405);
    echo json_encode(['mensagem' => 'Método não permitido.']);
    exit();
}