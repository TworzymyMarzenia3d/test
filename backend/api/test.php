<?php
require_once '../config/Database.php';

header("Content-Type: application/json");

try {

    $pdo = Database::getInstance();


    if ($pdo instanceof PDO) {
        echo json_encode(["success" => "Połączenie z bazą danych działa poprawnie."]);
    } else {
        echo json_encode(["error" => "Błąd: Nie udało się uzyskać połączenia PDO."]);
    }

} catch (Exception $e) {
    echo json_encode(["error" => "Wyjątek: " . $e->getMessage()]);
}