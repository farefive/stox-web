<?php
declare(strict_types=1);

require_once __DIR__ . '/PriceException.php';

/**
 * Asks the Finnhub service for the current price of one US stock.
 * The API key is read from the server config and is never put in a message.
 */
class FinnhubClient
{
    /**
     * @throws PriceServiceException when the problem affects every stock
     * @throws PriceException        when only this stock could not be priced
     */
    public static function currentPrice(string $ticker): float
    {
        $config = require __DIR__ . '/../config/config.php';

        if ($config['finnhub_key'] === '') {
            throw new PriceServiceException('No Finnhub API key is set on the server.');
        }

        $url = $config['finnhub_url']
            . '?symbol=' . rawurlencode($ticker)
            . '&token=' . rawurlencode($config['finnhub_key']);

        $curl = curl_init($url);
        curl_setopt_array($curl, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 3,
            CURLOPT_TIMEOUT        => 5,  // never keep the page waiting longer than this
            CURLOPT_FOLLOWLOCATION => false,
        ]);
        $body = curl_exec($curl);
        $status = (int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
        $errorCode = curl_errno($curl);
        // No curl_close(): the handle is freed automatically (PHP 8.0+), and PHP 8.5 reports the call as deprecated.

        if ($body === false) {
            // Log only the error number: the full text could include the URL (and key).
            error_log("FinnhubClient: request failed (curl error $errorCode)");
            throw new PriceServiceException('Could not reach the price service.');
        }
        if ($status === 401 || $status === 403) {
            throw new PriceServiceException('The price service rejected the API key.');
        }
        if ($status === 429) {
            throw new PriceServiceException('The price service rate limit was reached. Try again in a minute.');
        }
        if ($status !== 200) {
            throw new PriceException("The price service returned an error (HTTP $status).");
        }

        $data = json_decode($body, true);
        if (!is_array($data) || !isset($data['c']) || !is_numeric($data['c'])) {
            throw new PriceException('The price service sent an unexpected response.');
        }

        $price = (float) $data['c'];
        if ($price <= 0) {
            // Finnhub answers 0 for symbols it does not know.
            throw new PriceException("No price found for $ticker.");
        }
        return $price;
    }
}
