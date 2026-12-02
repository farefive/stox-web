<?php
declare(strict_types=1);

require_once __DIR__ . '/Database.php';

/**
 * Saves the last known price of each stock, so many visitors share one
 * request to the price service and a price is still available if it is down.
 */
class PriceModel
{
    /**
     * Returns ['price' => float, 'delayed' => bool, 'age_seconds' => int], or null if
     * nothing is saved. The age is worked out by the database so PHP and MariaDB
     * clocks cannot disagree.
     */
    public static function cached(string $ticker, string $market): ?array
    {
        $sql = 'SELECT price, is_delayed, TIMESTAMPDIFF(SECOND, fetched_at, NOW()) AS age_seconds
                FROM price_cache
                WHERE ticker = :ticker_value AND market = :market_value';
        $stmt = Database::connection()->prepare($sql);
        $stmt->bindParam('ticker_value', $ticker, PDO::PARAM_STR);
        $stmt->bindParam('market_value', $market, PDO::PARAM_STR);
        $stmt->execute();
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($row === false) {
            return null;
        }
        return [
            'price'       => (float) $row['price'],
            'delayed'     => (bool) $row['is_delayed'],
            'age_seconds' => (int) $row['age_seconds'],
        ];
    }

    public static function save(string $ticker, string $market, float $price, bool $delayed): void
    {
        $sql = 'INSERT INTO price_cache (ticker, market, price, is_delayed, fetched_at)
                VALUES (:ticker_value, :market_value, :price_value, :delayed_value, NOW())
                ON DUPLICATE KEY UPDATE
                    price = VALUES(price), is_delayed = VALUES(is_delayed), fetched_at = NOW()';
        $stmt = Database::connection()->prepare($sql);
        $stmt->bindParam('ticker_value', $ticker, PDO::PARAM_STR);
        $stmt->bindParam('market_value', $market, PDO::PARAM_STR);
        $stmt->bindValue('price_value', (string) $price, PDO::PARAM_STR);
        $stmt->bindValue('delayed_value', $delayed ? 1 : 0, PDO::PARAM_INT);
        $stmt->execute();
    }
}
