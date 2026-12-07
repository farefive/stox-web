<?php
declare(strict_types=1);

/**
 * Holdings API.
 *   GET    /controllers/holdings.php          -> list all holdings
 *   POST   /controllers/holdings.php          -> add a purchase (JSON body); the ticker must be in
 *                                                the stock lists and Tadawul shares must be whole
 *   PUT    /controllers/holdings.php?id=3     -> correct quantity and price (JSON body)
 *   DELETE /controllers/holdings.php?id=3     -> delete a holding
 *
 * The controller validates input and builds the response.
 * Database work happens in models/HoldingModel.php.
 */

require_once __DIR__ . '/../models/HoldingModel.php';
require_once __DIR__ . '/../models/StockCatalog.php';
require_once __DIR__ . '/respond.php';

/** Reads the JSON request body, or answers 400 if it is not valid JSON. */
function readJsonBody(): array
{
    $data = json_decode((string) file_get_contents('php://input'), true);
    if (!is_array($data)) {
        respond(400, ['error' => 'Request body must be valid JSON.']);
    }
    return $data;
}

/** Returns an error message, or null when the value is a number greater than 0. */
function positiveNumberError(string $value, string $label): ?string
{
    if (!is_numeric($value) || (float) $value <= 0 || (float) $value > 1e9) {
        return "$label must be a number greater than 0.";
    }
    return null;
}

/** Returns an error message when a Tadawul quantity has a fraction, otherwise null. */
function wholeSharesError(string $quantity, string $market): ?string
{
    if ($market === 'Tadawul' && is_numeric($quantity) && (float) $quantity != floor((float) $quantity)) {
        return 'Saudi stocks (Tadawul) can only be bought in whole shares.';
    }
    return null;
}

/** Reads ?id=3 from the URL, or answers 400 if it is missing or not a whole number. */
function readIdFromUrl(): int
{
    $id = (string) ($_GET['id'] ?? '');
    if (!preg_match('/^[0-9]{1,10}$/', $id)) {
        respond(400, ['error' => 'A numeric id is required, for example ?id=3.']);
    }
    return (int) $id;
}

try {
    $method = $_SERVER['REQUEST_METHOD'];

    if ($method === 'GET') {
        respond(200, ['holdings' => HoldingModel::all()]);
    }

    if ($method === 'POST') {
        $data = readJsonBody();

        $errors = [];

        $ticker = strtoupper(trim((string) ($data['ticker'] ?? '')));
        if (!preg_match('/^[A-Z0-9.\-]{1,10}$/', $ticker)) {
            $errors['ticker'] = 'Enter a ticker of 1 to 10 letters or numbers.';
        }

        $market = (string) ($data['market'] ?? '');
        if (!in_array($market, HoldingModel::MARKETS, true)) {
            $errors['market'] = 'Choose US or Tadawul.';
        } elseif (!isset($errors['ticker']) && $market !== StockCatalog::marketFor($ticker)) {
            // Digits-only tickers are Tadawul stocks, everything else is a US stock.
            $errors['market'] = 'A ticker made of digits belongs to Tadawul, any other ticker to the US market.';
        } elseif (!isset($errors['ticker']) && !StockCatalog::exists($ticker)) {
            // Only tickers found in the stock lists can be added.
            $errors['ticker'] = 'This ticker was not found. Pick a stock from the suggestions.';
        }

        $quantity = trim((string) ($data['quantity'] ?? ''));
        if ($message = positiveNumberError($quantity, 'Quantity')) {
            $errors['quantity'] = $message;
        } elseif ($message = wholeSharesError($quantity, $market)) {
            $errors['quantity'] = $message;
        }

        $price = trim((string) ($data['price'] ?? ''));
        if ($message = positiveNumberError($price, 'Price')) {
            $errors['price'] = $message;
        }

        $portfolio = trim((string) ($data['portfolio'] ?? 'Main Portfolio'));
        if ($portfolio === '' || mb_strlen($portfolio) > 100) {
            $errors['portfolio'] = 'Portfolio name must be 1 to 100 characters.';
        }

        if ($errors) {
            respond(422, ['error' => 'Please fix the highlighted fields.', 'fields' => $errors]);
        }

        HoldingModel::add($ticker, $market, $quantity, $price, $portfolio);
        respond(201, ['message' => "Added $ticker."]);
    }

    if ($method === 'PUT') {
        $id = readIdFromUrl();
        $data = readJsonBody();

        $market = HoldingModel::marketOf($id);
        if ($market === null) {
            respond(404, ['error' => 'That holding does not exist.']);
        }

        $errors = [];

        $quantity = trim((string) ($data['quantity'] ?? ''));
        if ($message = positiveNumberError($quantity, 'Quantity')) {
            $errors['quantity'] = $message;
        } elseif ($message = wholeSharesError($quantity, $market)) {
            $errors['quantity'] = $message;
        }

        $price = trim((string) ($data['price'] ?? ''));
        if ($message = positiveNumberError($price, 'Price')) {
            $errors['price'] = $message;
        }

        if ($errors) {
            respond(422, ['error' => 'Please fix the highlighted fields.', 'fields' => $errors]);
        }

        HoldingModel::update($id, $quantity, $price);
        respond(200, ['message' => 'Holding updated.']);
    }

    if ($method === 'DELETE') {
        $id = readIdFromUrl();

        if (!HoldingModel::delete($id)) {
            respond(404, ['error' => 'That holding does not exist.']);
        }
        respond(200, ['message' => 'Holding deleted.']);
    }

    header('Allow: GET, POST, PUT, DELETE');
    respond(405, ['error' => 'Method not allowed.']);
} catch (Throwable $e) {
    // Log the real reason on the server; never show database details to the browser.
    error_log('holdings.php: ' . $e->getMessage());
    respond(500, ['error' => 'Something went wrong on the server.']);
}
