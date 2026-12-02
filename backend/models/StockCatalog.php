<?php
declare(strict_types=1);

/**
 * The lists of stocks you can search for when adding a purchase.
 * The data comes from two CSV files in backend/data (US and Tadawul).
 */
class StockCatalog
{
    private const FILES = [
        'US'      => 'stocks-us.csv',
        'Tadawul' => 'stocks-tadawul.csv',
    ];
    private const MAX_RESULTS = 8;

    /**
     * The one rule that decides the market everywhere in the app:
     * a ticker made only of digits is a Tadawul stock, anything else is a US stock.
     */
    public static function marketFor(string $ticker): string
    {
        return preg_match('/^[0-9]+$/', $ticker) ? 'Tadawul' : 'US';
    }

    /**
     * Finds up to 8 stocks for what the user has typed so far.
     * Best matches first: exact symbol, symbol starts with it, name starts with it,
     * name contains it. A digits-only search looks in the Tadawul list, anything
     * else in the US list.
     *
     * @return array<int, array{symbol: string, name: string, market: string}>
     */
    public static function search(string $query): array
    {
        $query = trim($query);
        if ($query === '') {
            return [];
        }

        $market = self::marketFor($query);
        $needle = mb_strtolower($query);

        $handle = fopen(__DIR__ . '/../data/' . self::FILES[$market], 'r');
        if ($handle === false) {
            throw new RuntimeException('Could not open the stock list for ' . $market);
        }

        $ranked = [[], [], [], []]; // one list per rank, best rank first
        fgetcsv($handle, 0, ',', '"', ''); // skip the header row

        while (($row = fgetcsv($handle, 0, ',', '"', '')) !== false) {
            $symbol = trim((string) ($row[0] ?? ''));
            $name = trim((string) ($row[1] ?? ''));

            // Skip blank rows and symbols the app could not store later (like "ABR^D").
            if ($symbol === '' || !preg_match('/^[A-Za-z0-9.\-]{1,10}$/', $symbol)) {
                continue;
            }

            $symbolLower = mb_strtolower($symbol);
            $nameLower = mb_strtolower($name);

            if ($symbolLower === $needle) {
                $rank = 0;
            } elseif (str_starts_with($symbolLower, $needle)) {
                $rank = 1;
            } elseif (str_starts_with($nameLower, $needle)) {
                $rank = 2;
            } elseif (str_contains($nameLower, $needle)) {
                $rank = 3;
            } else {
                continue;
            }

            if (count($ranked[$rank]) < self::MAX_RESULTS) {
                $ranked[$rank][] = ['symbol' => $symbol, 'name' => $name, 'market' => $market];
            }
        }
        fclose($handle);

        return array_slice(array_merge(...$ranked), 0, self::MAX_RESULTS);
    }
}
