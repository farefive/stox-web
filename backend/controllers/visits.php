<?php
declare(strict_types=1);

/**
 * Visit counter API.
 *   GET  /controllers/visits.php  -> { total }
 *   POST /controllers/visits.php  -> counts one visit, then { total }
 */

require_once __DIR__ . '/../models/VisitModel.php';
require_once __DIR__ . '/respond.php';

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        respond(200, ['total' => VisitModel::total()]);
    }
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        respond(200, ['total' => VisitModel::record()]);
    }

    header('Allow: GET, POST');
    respond(405, ['error' => 'Method not allowed.']);
} catch (Throwable $e) {
    error_log('visits.php: ' . $e->getMessage());
    respond(500, ['error' => 'Something went wrong on the server.']);
}
