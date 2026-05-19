<?php
// backend/api/logout.php

session_start();

$_SESSION = [];
session_destroy();

header("Content-Type: application/json");
http_response_code(200);
echo json_encode(['mensagem' => 'Logout bem-sucedido.']);