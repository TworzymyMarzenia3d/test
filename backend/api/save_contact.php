<?php

ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);
date_default_timezone_set('Europe/Warsaw');
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

require_once '../config/Database.php';
$pdo = Database::getInstance();

// Obsługa preflight requestów CORS
if ($_SERVER['REQUEST_METHOD'] == "OPTIONS") {
    http_response_code(200);
    exit;
}

// Odbiór danych z JSON
$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    http_response_code(400);
    echo json_encode(["error" => "Brak danych wejściowych"]);
    exit;
}

$name = trim($input['name'] ?? '');
$phoneNumber = trim($input['phoneNumber'] ?? '');
$email = trim($input['email'] ?? '');
$message = trim($input['message'] ?? '');
$models = $input['models'] ?? [];

if (!$name || !$email || !$message) {
    http_response_code(400);
    echo json_encode(["error" => "Wszystkie pola są wymagane"]);
    exit;
}

$modelsJson = json_encode($models);
$ipAddress = $_SERVER['REMOTE_ADDR'] ?? null;
$userAgent = $_SERVER['HTTP_USER_AGENT'] ?? null;

// Zapis do bazy
try {
    $stmt = $pdo->prepare("
        INSERT INTO emails (name, phone_number, email, message, models, ip_address, user_agent)
        VALUES (:name, :phoneNumber, :email, :message, :models, :ipAddress, :userAgent)
    ");

    $stmt->execute([
        ':name' => $name,
        ':phoneNumber' => $phoneNumber,
        ':email' => $email,
        ':message' => $message,
        ':models' => $modelsJson,
        ':ipAddress' => $ipAddress,
        ':userAgent' => $userAgent,
    ]);

    $requestNumber = $pdo->lastInsertId();

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Błąd przy zapisie zapytania"]);
    exit;
}

//Przygotowanie maili
$adminEmail = 'kontakt@pliki3d.pl';

$headersClient = "From: Pliki3D.pl <kontakt@pliki3d.pl>\r\n";
$headersClient .= "Reply-To: kontakt@pliki3d.pl\r\n";
$headersClient .= "Content-Type: text/html; charset=UTF-8\r\n";

$messageClient = "
<html>
<head><title>Potwierdzenie zapytania #$requestNumber</title></head>
<body style='font-family: Arial, sans-serif; line-height:1.6; color:#333;'>
  <h2>Dzień dobry, $name!</h2>
  <p style='font-size:1.25rem'>Dziękujemy za kontakt z pliki3d.pl. Twoje zapytanie zostało przyjęte pod numerem <strong>#$requestNumber</strong>.</p>
";

if (!empty($models)) {
    $messageClient .= "<h3>Wybrane modele:</h3><ul style='padding-left:0; list-style:none;'>";
    foreach ($models as $model) {
        $modelName = htmlspecialchars($model['name']);
        $modelQty = htmlspecialchars($model['quantity']);
        $modelFilament = htmlspecialchars($model['filament']);
        $modelImage = !empty($model['image']) ? htmlspecialchars($model['image']) : null;

        $messageClient .= "<li style='display:flex;align-items:center;margin-bottom:20px;'>";
        if ($modelImage) {
            $messageClient .= "<img src='$modelImage' alt='$modelName' style='width:80px;height:auto;border-radius:8px;margin-right:15px;'>";
        }
        $messageClient .= "<div>
                <strong>$modelName</strong><br/>
                Filament: $modelFilament<br/>
                Ilość: $modelQty
            </div>
        </li>";
    }
    $messageClient .= "</ul>";
}

$messageClient .= "
  <p>Wkrótce się z Tobą skontaktujemy.</p>
  <hr style='margin:20px 0;'/>
  <p style='font-size:0.8em; color:#888;'>Wiadomość wygenerowana automatycznie. Prosimy nie odpowiadać na tego maila.</p>
</body>
</html>
";

$headersAdmin = "From: Pliki3D.pl <kontakt@pliki3d.pl>\r\n";
$headersAdmin .= "Reply-To: $email\r\n";
$headersAdmin .= "Content-Type: text/html; charset=UTF-8\r\n";



$messageAdmin = "
<html>
<head><title>Nowe zapytanie #$requestNumber</title></head>
<body style='font-family: Arial, sans-serif; line-height:1.6; color:#333;'>
  <h2>Nowe zapytanie #$requestNumber</h2>
  <p><strong>Imię i nazwisko:</strong> $name</p>
  <p><strong>Telefon:</strong> $phoneNumber</p>
  <p><strong>Email:</strong> $email</p>
  <p><strong>Wiadomość:</strong><br>$message</p>
";

if (!empty($models)) {
    $messageAdmin .= "<h3>Modele:</h3><table style='border-collapse:collapse; width:100%; margin-top:10px;'>
        <thead>
            <tr style='background-color:#f5f5f5;'>
                <th style='border:1px solid #ddd;padding:8px;text-align:left;'>Model</th>
                <th style='border:1px solid #ddd;padding:8px;text-align:left;'>Filament</th>
                <th style='border:1px solid #ddd;padding:8px;text-align:left;'>Ilość</th>
            </tr>
        </thead>
        <tbody>";
    foreach ($models as $model) {
        $modelName = htmlspecialchars($model['name']);
        $modelFilament = htmlspecialchars($model['filament']);
        $modelQty = htmlspecialchars($model['quantity']);
        $modelURL = htmlspecialchars($model['public_url']);

        $messageAdmin .= "
        <tr>
            <td style='border:1px solid #ddd;padding:8px;'>
                <a href='$modelURL' target='_blank' style='color:#4f46e5;'>$modelName</a>
            </td>
            <td style='border:1px solid #ddd;padding:8px;'>$modelFilament</td>
            <td style='border:1px solid #ddd;padding:8px;'>$modelQty</td>
        </tr>";
    }
    $messageAdmin .= "</tbody></table>";
}

$messageAdmin .= "</body></html>";

// Wysłanie maili
@mail($email, "Potwierdzenie zapytania #$requestNumber", $messageClient, $headersClient);
@mail($adminEmail, "Nowe zapytanie #$requestNumber", $messageAdmin, $headersAdmin);

// Odpowiedź do frontu
echo json_encode([
    "success" => true,
    "requestNumber" => $requestNumber,
]);
?>
