<?php
declare(strict_types=1);

/**
 * Demo router: lets ONE address serve both the built React app and the API,
 * so a single ngrok tunnel is enough.
 *
 *   php -S localhost:8000 -t frontend/dist backend/router.php
 *
 *   /api/holdings.php, /api/prices.php, /api/suggestions.php -> the controllers
 *                                        (nothing else under /api)
 *   a real file inside frontend/dist   -> sent as it is
 *   any other address                  -> index.html, so React Router pages
 *                                         such as /holdings/3 work after a refresh
 *
 * Only for demos on your own computer. It is not a production server.
 */

$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/';

if (str_starts_with($path, '/api/')) {
    $allowed = ['holdings.php', 'prices.php', 'suggestions.php'];
    $name = substr($path, strlen('/api/'));

    if (in_array($name, $allowed, true)) {
        require __DIR__ . '/controllers/' . $name;
        return true;
    }

    http_response_code(404);
    header('Content-Type: application/json; charset=utf-8');
    echo '{"error":"Not found."}';
    return true;
}

$root = realpath(__DIR__ . '/../frontend/dist');
if ($root === false) {
    http_response_code(503);
    echo 'The React app is not built yet. Run "npm run build" in the frontend folder.';
    return true;
}

$file = realpath($root . $path);
if ($file !== false && is_file($file) && str_starts_with($file, $root . DIRECTORY_SEPARATOR)) {
    return false; // let the built-in server send the file with the right content type
}

header('Content-Type: text/html; charset=utf-8');
readfile($root . DIRECTORY_SEPARATOR . 'index.html');
return true;
