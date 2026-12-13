-- stoX web: database setup (step 1)
-- Run with:  mysql -u root -p < database/install.sql

CREATE DATABASE IF NOT EXISTS stox
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE stox;

-- One row per stock per portfolio. Buying the same stock again in the same
-- portfolio updates the row (see models/HoldingModel.php).
-- Step 4 will replace portfolio_name with a portfolios table and add users.
CREATE TABLE IF NOT EXISTS holdings (
  id                INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  ticker            VARCHAR(10)   NOT NULL,
  market            ENUM('US', 'Tadawul') NOT NULL,
  quantity          DECIMAL(18,6) NOT NULL,
  average_buy_price DECIMAL(18,4) NOT NULL,
  portfolio_name    VARCHAR(100)  NOT NULL DEFAULT 'Main Portfolio',
  created_at        TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_ticker_portfolio (ticker, portfolio_name),
  CONSTRAINT chk_quantity_positive CHECK (quantity > 0),
  CONSTRAINT chk_price_positive CHECK (average_buy_price > 0)
) ENGINE=InnoDB;

-- Last known price of each stock, so one request to the price service is
-- shared by all visitors (see models/PriceModel.php).
CREATE TABLE IF NOT EXISTS price_cache (
  ticker     VARCHAR(10)   NOT NULL,
  market     ENUM('US', 'Tadawul') NOT NULL,
  price      DECIMAL(18,4) NOT NULL,
  is_delayed TINYINT(1)    NOT NULL DEFAULT 0,  -- 1 when the price service says it is delayed
  fetched_at TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (ticker, market)
) ENGINE=InnoDB;

-- For databases created before the is_delayed column existed (does nothing otherwise).
-- (The column is not called "delayed" because that is a reserved word in MariaDB.)
ALTER TABLE price_cache ADD COLUMN IF NOT EXISTS is_delayed TINYINT(1) NOT NULL DEFAULT 0;

-- The site-wide visit count is stored in the row with id 1.
CREATE TABLE IF NOT EXISTS site_visits (
  id    TINYINT UNSIGNED NOT NULL PRIMARY KEY,
  total BIGINT UNSIGNED NOT NULL
) ENGINE=InnoDB;

INSERT IGNORE INTO site_visits (id, total) VALUES (1, 0);

-- Sample data
INSERT IGNORE INTO holdings (ticker, market, quantity, average_buy_price) VALUES
  ('AAPL', 'US',      10,  150.0000),
  ('2222', 'Tadawul', 100,  28.5000);
