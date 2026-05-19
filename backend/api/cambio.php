<?php
// backend/api/cambio.php
// Endpoint para obter taxa de câmbio base->USD, com fallback se a API externa falhar

require_once '../config/db.php';
session_start();

header("Content-Type: application/json");

// Apenas utilizadores autenticados
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['mensagem' => 'Acesso não autorizado.']);
    exit();
}

// Moeda base fixa para simplificar (poderíamos ligar às contas mais tarde)
$base   = 'EUR';
$target = 'USD';

// URL da API externa de câmbio
$url = "https://api.exchangerate.host/latest?base={$base}&symbols={$target}";

$rate = null; // taxa que vamos tentar obter

// Tenta contactar a API externa
$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

// OPCIONAL: se tiveres problemas de SSL no PHP, podes descomentar estas duas linhas:
// curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
// curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, false);

$resposta = curl_exec($ch);
$http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$erro_curl = curl_error($ch);
curl_close($ch);

if ($resposta !== false && $http_code === 200) {
    $dados = json_decode($resposta, true);
    if (isset($dados['rates'][$target])) {
        $rate = (float) $dados['rates'][$target];
    }
}

// Se por algum motivo não conseguimos obter a taxa da API externa,
// usamos um valor "fixo" de fallback, apenas para o sistema não ficar quebrado.
if ($rate === null) {
    // Valor de fallback (podes ajustar se quiseres)
    $rate = 1.10;
    $fonte = 'fallback';
} else {
    $fonte = 'api_externa';
}

// Devolvemos SEM 502, sempre 200, para não encher a consola de erros
http_response_code(200);
echo json_encode([
    'base'   => $base,
    'target' => $target,
    'rate'   => $rate,
    'fonte'  => $fonte
]);