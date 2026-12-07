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
     * True when the ticker is in the US list (letters) or the Saudi list (digits).
     * Used to refuse purchases of tickers that do not exist.
     */
    public static function exists(string $ticker): bool
    {
        $found = self::search($ticker);
        // An exact symbol match is always the first result.
        return $found !== [] && strcasecmp($found[0]['symbol'], trim($ticker)) === 0;
    }

    /**
     * The characters a search may contain: English letters, digits, spaces and the
     * few symbols found in tickers and company names (for example "AT&T" or "Co.").
     */
    public static function isValidQuery(string $query): bool
    {
        return preg_match('/^[A-Za-z0-9 .,&\-]+$/', $query) === 1;
    }

    /**
     * Finds up to 8 stocks for what the user has typed so far.
     * Best matches first: exact symbol, symbol starts with it, name starts with it,
     * name contains it. A search made only of digits looks in the Tadawul list
     * (Saudi tickers are numbers). A search with letters looks in both lists, and
     * a Saudi stock can be found by its company name or its short trading name
     * (for example "aramco"). Inside one rank, the two markets take turns so
     * neither one hides the other.
     *
     * @return array<int, array{symbol: string, name: string, market: string}>
     */
    public static function search(string $query): array
    {
        $query = trim($query);
        if ($query === '' || !self::isValidQuery($query)) {
            return [];
        }

        $needle = mb_strtolower($query);
        $markets = self::marketFor($query) === 'Tadawul' ? ['Tadawul'] : ['US', 'Tadawul'];

        $ranked = [[], [], [], []]; // one list per rank, best rank first, each split by market
        foreach ($markets as $market) {
            $ranked = self::searchList($market, $needle, $ranked);
        }

        $results = [];
        foreach ($ranked as $byMarket) {
            // Take one stock from each market in turn.
            $us = $byMarket['US'] ?? [];
            $tadawul = $byMarket['Tadawul'] ?? [];
            for ($i = 0; $i < max(count($us), count($tadawul)); $i++) {
                if (isset($us[$i])) {
                    $results[] = $us[$i];
                }
                if (isset($tadawul[$i])) {
                    $results[] = $tadawul[$i];
                }
            }
        }

        return array_slice($results, 0, self::MAX_RESULTS);
    }

    /**
     * Reads one CSV list and adds its matches to $ranked[rank][market].
     * Column 0 is the symbol, column 1 the name and, in the Tadawul file,
     * column 2 the short trading name.
     */
    private static function searchList(string $market, string $needle, array $ranked): array
    {
        $handle = fopen(__DIR__ . '/../data/' . self::FILES[$market], 'r');
        if ($handle === false) {
            throw new RuntimeException('Could not open the stock list for ' . $market);
        }

        fgetcsv($handle, 0, ',', '"', ''); // skip the header row

        while (($row = fgetcsv($handle, 0, ',', '"', '')) !== false) {
            $symbol = trim((string) ($row[0] ?? ''));
            $name = trim((string) ($row[1] ?? ''));
            $tradingName = $market === 'Tadawul' ? trim((string) ($row[2] ?? '')) : '';

            // Skip blank rows and symbols the app could not store later (like "ABR^D").
            if ($symbol === '' || !preg_match('/^[A-Za-z0-9.\-]{1,10}$/', $symbol)) {
                continue;
            }

            $symbolLower = mb_strtolower($symbol);
            $names = [mb_strtolower($name), mb_strtolower($tradingName)];

            if ($symbolLower === $needle) {
                $rank = 0;
            } elseif (str_starts_with($symbolLower, $needle)) {
                $rank = 1;
            } elseif (self::anyStartsWith($names, $needle)) {
                $rank = 2;
            } elseif (self::anyContains($names, $needle)) {
                $rank = 3;
            } else {
                continue;
            }

            if (count($ranked[$rank][$market] ?? []) < self::MAX_RESULTS) {
                $ranked[$rank][$market][] = ['symbol' => $symbol, 'name' => $name, 'market' => $market];
            }
        }
        fclose($handle);

        return $ranked;
    }

    private static function anyStartsWith(array $names, string $needle): bool
    {
        foreach ($names as $name) {
            if ($name !== '' && str_starts_with($name, $needle)) {
                return true;
            }
        }
        return false;
    }

    private static function anyContains(array $names, string $needle): bool
    {
        foreach ($names as $name) {
            if ($name !== '' && str_contains($name, $needle)) {
                return true;
            }
        }
        return false;
    }
}
