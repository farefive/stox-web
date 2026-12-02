<?php
// Settings. Order of priority: environment variable, then config/local.php
// (never shared, see local.example.php), then the default written here.
$local = file_exists(__DIR__ . '/local.php') ? require __DIR__ . '/local.php' : [];

$setting = function (string $name, string $envName, string $default) use ($local): string {
    $fromEnv = getenv($envName);
    if ($fromEnv !== false && $fromEnv !== '') {
        return $fromEnv;
    }
    return (string) ($local[$name] ?? $default);
};

return [
    'db_host' => $setting('db_host', 'STOX_DB_HOST', '127.0.0.1'),
    'db_port' => $setting('db_port', 'STOX_DB_PORT', '3306'),
    'db_name' => $setting('db_name', 'STOX_DB_NAME', 'stox'),
    'db_user' => $setting('db_user', 'STOX_DB_USER', 'root'),
    'db_pass' => $setting('db_pass', 'STOX_DB_PASS', ''),

    // Live prices. The keys stay on the server and are never sent to the browser.
    // US stocks come from Finnhub, Saudi (Tadawul) stocks from Sahmk.
    'finnhub_key' => $setting('finnhub_key', 'STOX_FINNHUB_KEY', ''),
    'finnhub_url' => $setting('finnhub_url', 'STOX_FINNHUB_URL', 'https://finnhub.io/api/v1/quote'),
    'sahmk_key'   => $setting('sahmk_key', 'STOX_SAHMK_KEY', ''),
    'sahmk_url'   => $setting('sahmk_url', 'STOX_SAHMK_URL', 'https://api.sahmk.sa/api/v1/quote'),

    // How long a saved price is reused, in seconds. The free Sahmk plan allows only
    // 100 requests a day and its prices are 15 minutes old anyway, so they are kept longer.
    'price_cache_seconds' => ['US' => 300, 'Tadawul' => 900],
];
