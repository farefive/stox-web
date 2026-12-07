<?php
declare(strict_types=1);

require_once __DIR__ . '/PriceException.php';

/**
 * Asks the Sahmk service for the current price of one Saudi (Tadawul) stock.
 * Docs: https://www.sahmk.sa/api-docs.md
 *
 * The API key is sent in the X-API-Key header (never in the URL) and is never
 * put in a message. The free plan allows 100 requests a day and its prices are
 * delayed about 15 minutes, which is why these prices are saved longer.
 */
class SahmkClient
{
    /**
     * @return array{price: float, delayed: bool}
     * @throws PriceServiceException when the problem affects every stock
     * @throws PriceException        when only this stock could not be priced
     */
    public static function currentQuote(string $symbol): array
    {
        $config = require __DIR__ . '/../config/config.php';

        if ($config['sahmk_key'] === '') {
            throw new PriceServiceException('No Sahmk API key is set on the server.');
        }

        $curl = curl_init($config['sahmk_url'] . '/' . rawurlencode($symbol) . '/');
        curl_setopt_array($curl, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 3,
            CURLOPT_TIMEOUT        => 5,
            CURLOPT_FOLLOWLOCATION => false,
            CURLOPT_HTTPHEADER     => [
                'X-API-Key: ' . $config['sahmk_key'],
                'Accept: application/json',
            ],
        ]);
        $body = curl_exec($curl);
        $status = (int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
        $errorCode = curl_errno($curl);
        // No curl_close(): the handle is freed automatically (PHP 8.0+), and PHP 8.5 reports the call as deprecated.

        if ($body === false) {
            // Log only the error number: the full text could include request details.
            error_log("SahmkClient: request failed (curl error $errorCode)");
            throw new PriceServiceException('Could not reach the price service.');
        }

        $data = json_decode($body, true);
        $apiCode = is_array($data) && isset($data['error']['code']) ? (string) $data['error']['code'] : '';

        // Status codes and error codes are listed in the Sahmk docs ("Error Codes").
        if ($status === 401 || ($status === 403 && $apiCode !== 'PLAN_LIMIT')) {
            throw new PriceServiceException('The price service rejected the API key.');
        }
        if ($status === 403) {
            throw new PriceServiceException('The Sahmk plan does not allow this request.');
        }
        if ($status === 429) {
            throw new PriceServiceException('The price service request limit was reached (the free plan allows 100 a day). Try again later.');
        }
        if ($status === 404) {
            throw new PriceException("No price found for $symbol.");
        }
        if ($status === 409) {
            throw new PriceException("The price for $symbol is temporarily unavailable.");
        }
        if ($status !== 200) {
            throw new PriceException("The price service returned an error (HTTP $status).");
        }

        if (!is_array($data) || !isset($data['price']) || !is_numeric($data['price'])) {
            throw new PriceException('The price service sent an unexpected response.');
        }
        $price = (float) $data['price'];
        if ($price <= 0) {
            throw new PriceException("No price found for $symbol.");
        }

        return ['price' => $price, 'delayed' => (bool) ($data['is_delayed'] ?? false)];
    }
}
