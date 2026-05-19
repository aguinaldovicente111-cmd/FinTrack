<?php
// backend/api/exportar_movimentos_csv.php
// Exporta todos os movimentos do utilizador autenticado em formato CSV

require_once '../config/db.php';
session_start();

// Apenas utilizadores autenticados
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    header("Content-Type: text/plain; charset=utf-8");
    echo "Acesso não autorizado.";
    exit();
}

$utilizador_id = (int) $_SESSION['user_id'];

// Nome do ficheiro
$nome_ficheiro = "movimentos_" . date('Y-m-d') . ".csv";

// Cabeçalhos HTTP para download de CSV
header('Content-Type: text/csv; charset=utf-8');
header('Content-Disposition: attachment; filename="' . $nome_ficheiro . '"');

// Abrir “ficheiro” de saída
$output = fopen('php://output', 'w');

// Cabeçalho do CSV
fputcsv($output, ['Data', 'Conta', 'Tipo', 'Categoria', 'Descrição', 'Valor', 'Moeda']);

// Query para obter movimentos + conta
$query = "SELECT 
            m.data_movimento,
            c.nome_conta,
            m.tipo,
            m.categoria,
            m.descricao,
            m.valor,
            c.moeda
          FROM movimentos m
          JOIN contas_financeiras c ON m.conta_id = c.id
          WHERE m.utilizador_id = :uid
          ORDER BY m.data_movimento DESC, m.id DESC";

$stmt = $conn->prepare($query);
$stmt->bindParam(':uid', $utilizador_id, PDO::PARAM_INT);
$stmt->execute();

while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
    $linha = [
        $row['data_movimento'],
        $row['nome_conta'],
        $row['tipo'],
        $row['categoria'],
        $row['descricao'],
        number_format((float)$row['valor'], 2, '.', ''), // Valor com 2 casas decimais
        $row['moeda']
    ];

    fputcsv($output, $linha);
}

fclose($output);
exit();