<?php
declare(strict_types=1);

require_once __DIR__ . '/../models/VisitModel.php';
require_once __DIR__ . '/respond.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405, ['error' => 'Method not allowed.']);
}

try {
    respond(200, ['total' => VisitModel::record()]);
} catch (Throwable $e) {
    error_log('visits.php: ' . $e->getMessage());
    respond(500, ['error' => 'Something went wrong on the server.']);
}
