<?php
declare(strict_types=1);

require_once __DIR__ . '/Database.php';

class VisitModel
{
    public static function record(): int
    {
        $db = Database::connection();
        $db->exec('INSERT INTO site_visits (id, total) VALUES (1, 1)
                   ON DUPLICATE KEY UPDATE total = total + 1');

        return (int) $db->query('SELECT total FROM site_visits WHERE id = 1')->fetchColumn();
    }
}
