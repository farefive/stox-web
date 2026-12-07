<?php
declare(strict_types=1);

/**
 * Search suggestions API.
 *   GET /controllers/suggestions.php?q=nvi -> up to 8 matching stocks
 *
 * A search made only of digits looks in the Tadawul list; a search with letters
 * looks in both lists. Only English letters are accepted: any other character
 * gives an empty list. Each result is { symbol, name, market }.
 */

require_once __DIR__ . '/../models/StockCatalog.php';
require_once __DIR__ . '/respond.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        header('Allow: GET');
        respond(405, ['error' => 'Method not allowed.']);
    }

    $query = trim((string) ($_GET['q'] ?? ''));

    // Nothing sensible is longer than this, so skip the search instead of scanning for it.
    if ($query === '' || mb_strlen($query) > 40) {
        respond(200, ['suggestions' => []]);
    }

    respond(200, ['suggestions' => StockCatalog::search($query)]);
} catch (Throwable $e) {
    error_log('suggestions.php: ' . $e->getMessage());
    respond(500, ['error' => 'Something went wrong on the server.']);
}
