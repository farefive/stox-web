<?php
declare(strict_types=1);

require_once __DIR__ . '/Database.php';

/**
 * All database access for the holdings table lives here.
 * Every query uses prepared statements.
 */
class HoldingModel
{
    public const MARKETS = ['US', 'Tadawul'];

    /** @return array<int, array<string, mixed>> */
    public static function all(): array
    {
        $sql = 'SELECT id, ticker, market, quantity, average_buy_price, portfolio_name
                FROM holdings
                ORDER BY portfolio_name, ticker';
        return Database::connection()->query($sql)->fetchAll();
    }

    /**
     * Adds a purchase. Buying a stock that is already in the portfolio adds
     * to the quantity and recalculates the weighted average buy price.
     *
     * In MySQL/MariaDB the SET assignments run left to right, so the average
     * price MUST be calculated before quantity changes. Do not reorder them.
     */
    public static function add(string $ticker, string $market, string $quantity, string $price, string $portfolio): void
    {
        $sql = 'INSERT INTO holdings (ticker, market, quantity, average_buy_price, portfolio_name)
                VALUES (:ticker, :market, :quantity, :price, :portfolio)
                ON DUPLICATE KEY UPDATE
                    average_buy_price = ((quantity * average_buy_price)
                                       + (VALUES(quantity) * VALUES(average_buy_price)))
                                       / (quantity + VALUES(quantity)),
                    quantity = quantity + VALUES(quantity)';
        $stmt = Database::connection()->prepare($sql);
        $stmt->execute([
            ':ticker'    => $ticker,
            ':market'    => $market,
            ':quantity'  => $quantity,
            ':price'     => $price,
            ':portfolio' => $portfolio,
        ]);
    }

    /** Returns true when a holding with this id exists. */
    public static function exists(int $id): bool
    {
        $stmt = Database::connection()->prepare('SELECT id FROM holdings WHERE id = :id_value');
        $stmt->bindParam('id_value', $id, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetch(PDO::FETCH_ASSOC) !== false;
    }

    /** Returns the market ('US' or 'Tadawul') of a holding, or null when it does not exist. */
    public static function marketOf(int $id): ?string
    {
        $stmt = Database::connection()->prepare('SELECT market FROM holdings WHERE id = :id_value');
        $stmt->bindParam('id_value', $id, PDO::PARAM_INT);
        $stmt->execute();
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row === false ? null : (string) $row['market'];
    }

    /**
     * Corrects the quantity and average buy price of one holding.
     * Check exists() first: MariaDB reports 0 changed rows when the new values
     * equal the old ones, so rowCount() cannot tell "not found" from "no change".
     */
    public static function update(int $id, string $quantity, string $price): void
    {
        $sql = 'UPDATE holdings
                SET quantity = :quantity_value, average_buy_price = :price_value
                WHERE id = :id_value';
        $stmt = Database::connection()->prepare($sql);
        $stmt->bindParam('quantity_value', $quantity, PDO::PARAM_STR);
        $stmt->bindParam('price_value', $price, PDO::PARAM_STR);
        $stmt->bindParam('id_value', $id, PDO::PARAM_INT);
        $stmt->execute();
    }

    /** Deletes one holding. Returns true if a row was deleted. */
    public static function delete(int $id): bool
    {
        $stmt = Database::connection()->prepare('DELETE FROM holdings WHERE id = :id_value');
        $stmt->bindParam('id_value', $id, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->rowCount() == 1;
    }
}
