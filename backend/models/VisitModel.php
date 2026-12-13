<?php
declare(strict_types=1);

require_once __DIR__ . '/Database.php';

/** The site's visit count, kept in the single row of the site_visits table. */
class VisitModel
{
    private const ROW_ID = 1;

    public static function total(): int
    {
        $stmt = Database::connection()->prepare('SELECT total FROM site_visits WHERE id = :id_value');
        $stmt->execute([':id_value' => self::ROW_ID]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($row === false) {
            throw new RuntimeException('The site_visits row is missing. See the upgrade step in README.md.');
        }
        return (int) $row['total'];
    }

    /** Adds one visit and returns the new total. */
    public static function record(): int
    {
        $stmt = Database::connection()->prepare('UPDATE site_visits SET total = total + 1 WHERE id = :id_value');
        $stmt->execute([':id_value' => self::ROW_ID]);
        return self::total();
    }
}
