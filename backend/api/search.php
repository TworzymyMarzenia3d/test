<?php

ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

require_once '../config/Database.php';
$pdo = Database::getInstance();

// Obsługa preflight requestów CORS
if ($_SERVER['REQUEST_METHOD'] == "OPTIONS") {
    http_response_code(200);
    exit;
}

// Pobranie i walidacja danych z frontendu**
$input = json_decode(file_get_contents('php://input'), true);
$query = isset($input['query']) ? trim($input['query']) : "";
$categories = isset($input['categories']) ? $input['categories'] : [];
$priceType = isset($input['priceType']) ? $input['priceType'] : "all";
$page = isset($input['page']) ? intval($input['page']) : 1;

// Walidacja wejściowych danych
if (!is_array($categories)) {
    echo json_encode(["error" => "Nieprawidłowy format kategorii"]);
    exit;
}

$validPriceTypes = ["free", "paid", "all"];
if (!in_array($priceType, $validPriceTypes)) {
    $priceType = "all"; // Domyślna wartość
}

// Ustawienie limitu i offsetu dla paginacji
$limit = 500;
$offset = ($page - 1) * $limit;

// Obsługa przypadków pustego `query` i kategorii
if (empty($query) && empty($categories)) {
    echo json_encode(["error" => "Pusta fraza wyszukiwania"]);
    exit;
}

// Inicjalizacja tablicy parametrów dla PDO
$params = [];

// Budowa zapytania SQL
$sql = "SELECT m.*, 0 AS relevance_score_grouped FROM models m WHERE 1=1";

// Jeśli użytkownik podał frazę, dodajemy wyszukiwanie
if (!empty($query)) {
    $sql = "SELECT 
    m.origin,
    m.name,
    m.images,
    m.category_id,
    m.description,
    m.public_url,
    m.license,
    m.author,
    m.price
       ROUND(( 
           MATCH(m.name) AGAINST (:query IN NATURAL LANGUAGE MODE) +
           COALESCE((SELECT MAX(MATCH(t.tag, t.tag_pl) AGAINST (:query IN NATURAL LANGUAGE MODE))
               FROM model_tags mt 
               JOIN tags t ON mt.tag_id = t.id 
               WHERE mt.model_id = m.id), 0)
       ) / 5) * 5 AS relevance_score_grouped
       FROM models m
       WHERE (MATCH(m.name) AGAINST (:query IN NATURAL LANGUAGE MODE)
          OR EXISTS (
               SELECT 1 FROM model_tags mt 
               JOIN tags t ON mt.tag_id = t.id 
               WHERE mt.model_id = m.id 
               AND MATCH(t.tag, t.tag_pl) AGAINST (:query IN NATURAL LANGUAGE MODE)
          ))";
    
    $params[":query"] = $query;
}

// Filtracja według kategorii
if (!empty($categories)) {
    $categoryPlaceholders = [];
    foreach ($categories as $index => $cat) {
        $placeholder = ":cat$index";
        $categoryPlaceholders[] = $placeholder;
        $params[$placeholder] = $cat;
    }
    $sql .= " AND m.category_id IN (" . implode(",", $categoryPlaceholders) . ")";
}

// Filtracja według ceny
if ($priceType === "free") {
    $sql .= " AND m.price = 0";
} elseif ($priceType === "paid") {
    $sql .= " AND m.price > 0";
}

// Sortowanie wyników
if (!empty($query)) {
    $sql .= " ORDER BY relevance_score_grouped DESC, m.popularity_score DESC";
} else {
    $sql .= " ORDER BY m.popularity_score DESC";
}

// Paginacja
$sql .= " LIMIT " . (int) $limit . " OFFSET " . (int) $offset;

// Debugowanie SQL
error_log("Final SQL: " . $sql);
error_log("Params: " . json_encode($params));

// Wykonanie zapytania
$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$results = $stmt->fetchAll(PDO::FETCH_ASSOC);

//Konwersja kolumny `images` z JSON na tablicę PHP
foreach ($results as &$model) {
    if (!empty($model['images'])) {
        $model['images'] = json_decode($model['images'], true);
    }
}


// Zwrot danych w JSON
echo json_encode([
    "models" => $results,
    "page" => $page,
    "limit" => $limit
]);

?>
