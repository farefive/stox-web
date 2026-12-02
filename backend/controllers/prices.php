<?php
declare(strict_types=1);

/**
 * Prices API.
 *   GET /controllers/prices.php -> a price for every stock in the portfolio
 *
 * US stocks are priced by Finnhub, Saudi (Tadawul) stocks by Sahmk.
 * Each entry is keyed "MARKET:TICKER" and looks like:
 *   { price: 189.5 | null, source: 'live' | 'cache' | 'stale' | 'unavailable',
 *     delayed: true | false, age_seconds: 12 | null, message: 'text' | null }
 *
 * live        - just fetched from the price service
 * cache       - saved recently, so no request was needed
 * stale       - the service failed, so an older saved price is shown (message says why)
 * unavailable - the service failed and nothing is saved
 * delayed     - the service says the price is about 15 minutes old (free Sahmk plan)
 */

require_once __DIR__ . '/../models/HoldingModel.php';
require_once __DIR__ . '/../models/PriceModel.php';
require_once __DIR__ . '/../models/FinnhubClient.php';
require_once __DIR__ . '/../models/SahmkClient.php';
require_once __DIR__ . '/respond.php';

/** Builds the entry for a stock whose price could not be fetched. */
function failedEntry(?array $saved, string $message): array
{
    if ($saved !== null) {
        return [
            'price' => $saved['price'], 'source' => 'stale', 'delayed' => $saved['delayed'],
            'age_seconds' => $saved['age_seconds'], 'message' => $message,
        ];
    }
    return [
        'price' => null, 'source' => 'unavailable', 'delayed' => false,
        'age_seconds' => null, 'message' => $message,
    ];
}

/**
 * $outages remembers, per market, a failure that affects every stock of that market.
 * Once it is set, the remaining stocks of that market skip the request, so a down
 * service costs one wait, not one per stock. The other market is not affected.
 */
function priceFor(string $ticker, string $market, array $config, array &$outages): array
{
    $label = $market === 'Tadawul' ? 'Saudi prices' : 'US prices';
    $maxAgeSeconds = (int) $config['price_cache_seconds'][$market];

    $saved = PriceModel::cached($ticker, $market);
    if ($saved !== null && $saved['age_seconds'] < $maxAgeSeconds) {
        return [
            'price' => $saved['price'], 'source' => 'cache', 'delayed' => $saved['delayed'],
            'age_seconds' => $saved['age_seconds'], 'message' => null,
        ];
    }

    if (isset($outages[$market])) {
        return failedEntry($saved, $outages[$market]);
    }

    try {
        if ($market === 'Tadawul') {
            $quote = SahmkClient::currentQuote($ticker);
            $price = $quote['price'];
            $delayed = $quote['delayed'];
        } else {
            $price = FinnhubClient::currentPrice($ticker);
            $delayed = false;
        }
        PriceModel::save($ticker, $market, $price, $delayed);
        return [
            'price' => $price, 'source' => 'live', 'delayed' => $delayed,
            'age_seconds' => 0, 'message' => null,
        ];
    } catch (PriceServiceException $e) {
        $outages[$market] = $label . ': ' . $e->getMessage();
        return failedEntry($saved, $outages[$market]);
    } catch (PriceException $e) {
        return failedEntry($saved, $label . ': ' . $e->getMessage());
    }
}

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        header('Allow: GET');
        respond(405, ['error' => 'Method not allowed.']);
    }

    $config = require __DIR__ . '/../config/config.php';

    $prices = [];
    $outages = [];
    foreach (HoldingModel::all() as $holding) {
        $key = $holding['market'] . ':' . $holding['ticker'];
        if (!isset($prices[$key])) {
            $prices[$key] = priceFor($holding['ticker'], $holding['market'], $config, $outages);
        }
    }

    respond(200, ['prices' => $prices]);
} catch (Throwable $e) {
    error_log('prices.php: ' . $e->getMessage());
    respond(500, ['error' => 'Something went wrong on the server.']);
}
