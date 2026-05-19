<?php
// backend/api/verificar_sessao.php

require_once '../config/db.php'; // por causa do header JSON
session_start();

if (isset($_SESSION['user_id'])) {
    http_response_code(200);
    echo json_encode([
        'logado' => true,
        'user' => [
            'id'   => $_SESSION['user_id'],
            'nome' => $_SESSION['user_nome'],
            'tipo' => $_SESSION['user_tipo']
        ]
    ]);
} else {
    http_response_code(401);
    echo json_encode(['logado' => false]);
}