# stoX web

**stoX** is a stocks portfolio manager. It keeps all of your holdings in one place, shows live prices,
and calculates your profit or loss. This is the web version, built for the CPIT-405 (Web Applications)
final project. It was rebuilt from stoX, a Java desktop app made for CPIT-252.

Built with **React** (Vite) and React Router on the front end, a **PHP** API, and a **MariaDB** database.

![The stoX dashboard](docs/screenshots/01-dashboard.jpg)

## Features

- **Search as you type** when adding a stock: type a ticker or company name and pick from the
  suggestions (arrow keys and Enter, or the mouse). A ticker made only of digits is a Saudi (Tadawul)
  stock, anything else is a US stock, and the app works out the market for you.
- **Add purchases**, including fractional US shares (for example 0.5). Saudi (Tadawul) shares must be whole numbers. Buying a stock you already own adds to
  its shares and recalculates the weighted average buy price.
- **Company logos** before each ticker in the table and in the search suggestions, loaded in the browser from Tadawul Group (Saudi stocks) and EODHD (US stocks). A stock without a logo shows an empty box.
- **Your own column order:** small ◀ ▶ buttons under each table heading move that column left or right. The order is remembered in a cookie, and "Reset column order" restores the default. (Hidden on phones.)
- **Visit counter** in the header: the total number of visits, stored in the database. A visit is counted
  once per browser session, so reloading does not add to it.
- **Three portfolio views:** the main portfolio with every holding, a US market portfolio and a Saudi
  market portfolio, each with its own totals. The choice is kept in the address (`?portfolio=us`).
- **Live prices:** US stocks from Finnhub and Saudi stocks from Sahmk (about 15 minutes delayed on the
  free plan), with profit/loss per holding and totals for market value and profit/loss.
- **Edit and delete** holdings. Double-click a row (or press Edit), then Enter saves and Escape cancels.
- **Search and sort** the table: type a ticker to filter, click a column header to sort.
- **Summary cards** for the portfolio on screen, one per currency: total cost, market value,
  profit/loss in amount and percent, and the best and worst performer.
- **Charts** drawn with plain HTML and CSS (no chart library): an **allocation** bar per currency
  showing each holding's share of market value (small ones grouped as "Other"), and a
  **profit/loss by holding** chart of each holding's return in percent, best first. Every bar sits next
  to the same figures in text, and gains and losses carry a + or - sign, so nothing depends on colour.
  They follow the selected portfolio and appear once prices are available.
- **Currency option** ("Show amounts in"): keep each market in its own currency (default), or convert
  the summary and both charts to US dollars or Saudi riyals. The riyal is pegged to the dollar, so a
  fixed rate of 1 USD = 3.75 SAR is used and no exchange-rate service is needed. The choice is kept in
  the address (`?currency=usd`) next to the portfolio choice. The holdings table stays in each
  stock's own currency.
- **Dark and light mode**: dark (teal on dark grey, like the stoX desktop app) is the default. The
  button in the header switches the colours and remembers the choice in a cookie for a year.
- **Detail page** for each holding with its price, market value and percentage gain or loss.
- **Form validation** in the browser and again on the server, with a clear message for each field.
- **Two currencies:** US stocks in USD and Saudi (Tadawul) stocks in SAR, totalled separately.
- **Works on phones.** On small screens less important columns are hidden so the buttons stay reachable.
- **Accessible:** semantic HTML (header, nav, main, footer, table headers), a skip link, labelled
  fields, text alternatives for images, and a + or - sign on profit/loss, never colour alone.

- **Login page:** the dashboard, the add form and the holding pages need a login (Firebase
  Authentication). Visitors who are not logged in are sent to `/login`. See [Set up the login](#set-up-the-login-firebase).

Not built yet: separate portfolios per user, and a login that protects the PHP API itself (see the
warning in that section).

## Screenshots

| Search suggestions | Saudi market portfolio |
|---|---|
| ![Typing "nvi" in the search box shows matching US stocks, with the first one highlighted](docs/screenshots/06-search-suggestions.jpg) | ![The Saudi market portfolio showing a delayed Saudi price](docs/screenshots/07-saudi-portfolio.jpg) |

| Editing a row | Form validation |
|---|---|
| ![Editing a holding](docs/screenshots/02-edit-row.jpg) | ![Add purchase form showing validation messages](docs/screenshots/03-add-purchase-validation.jpg) |

| Holding details | On a phone |
|---|---|
| ![Detail page for one holding](docs/screenshots/04-holding-detail.jpg) | <img src="docs/screenshots/05-dashboard-phone.jpg" alt="The dashboard on a phone-sized screen" width="260"> |

*All screenshots were taken from the running app with real prices: US prices from Finnhub, and Saudi
prices from Sahmk, which are delayed about 15 minutes on the free plan (the small "(delayed)" note).*

## What you need

- Node.js 20 or newer
- PHP 8.1 or newer with the `pdo_mysql` and `curl` extensions (XAMPP 8.2 has both)
- MariaDB 10.4 or newer (MySQL also works)
- A free [Finnhub](https://finnhub.io/) API key for live US prices and a free
  [Sahmk](https://www.sahmk.sa/developers/register) API key for live Saudi prices (the app still works
  without them; prices then show "n/a" with a message that says why)

On Windows these instructions assume XAMPP in `C:\xampp`. XAMPP does not add PHP or MariaDB to your
PATH, so the commands use full paths. On a Mac, see [Set it up on macOS](#set-it-up-on-macos-once).

## Set it up (once)

1. **Install the front-end packages**, from the `frontend` folder:

   ```powershell
   npm install
   ```

2. **Start MariaDB** (leave this window open):

   ```powershell
   C:\xampp\mysql\bin\mysqld.exe --defaults-file=C:\xampp\mysql\bin\my.ini --console
   ```

3. **Create the database**, from the `stox-web` folder:

   ```powershell
   Get-Content database\install.sql -Raw | C:\xampp\mysql\bin\mysql.exe -u root
   ```

   XAMPP's `root` account has no password by default. If yours does, or you use another user, set
   `STOX_DB_USER` and `STOX_DB_PASS` before starting PHP (also `STOX_DB_HOST`, `STOX_DB_PORT`,
   `STOX_DB_NAME`).

4. **Add your price keys.** Copy `backend/config/local.example.php` to `backend/config/local.php`
   and paste your Finnhub key and your Sahmk key. `local.php` is listed in `.gitignore`, so it is not
   shared. (The `STOX_FINNHUB_KEY` and `STOX_SAHMK_KEY` environment variables also work, and win over
   `local.php`.) Restart the PHP server after changing keys.

## Set it up on macOS (once)

These steps use [Homebrew](https://brew.sh/) instead of XAMPP. Skip them on Windows.

1. **Install PHP and MariaDB** (Node.js 20 or newer is also needed):

   ```bash
   brew install php mariadb
   ```

2. **Install the front-end packages**, from the `frontend` folder:

   ```bash
   npm install
   ```

3. **Start MariaDB** (leave this window open, or add `&` at the end to run it in the background):

   ```bash
   /opt/homebrew/opt/mariadb/bin/mariadbd-safe --datadir=/opt/homebrew/var/mysql
   ```

   On an Intel Mac, Homebrew lives in `/usr/local` instead of `/opt/homebrew`.

4. **Create the database**, from the `stox-web` folder. Homebrew's MariaDB lets your own Mac user in
   without a password, but not `root` (and PHP connects over TCP, which needs a password), so the app
   uses its own account. Choose your own password instead of `choose-a-password`:

   ```bash
   mariadb < database/install.sql
   ```

   ```bash
   mariadb -e "CREATE USER 'stox'@'localhost' IDENTIFIED BY 'choose-a-password'; CREATE USER 'stox'@'127.0.0.1' IDENTIFIED BY 'choose-a-password'; GRANT SELECT, INSERT, UPDATE, DELETE ON stox.* TO 'stox'@'localhost'; GRANT SELECT, INSERT, UPDATE, DELETE ON stox.* TO 'stox'@'127.0.0.1';"
   ```

5. **Add the database login and your price keys.** Copy `backend/config/local.example.php` to
   `backend/config/local.php`, then add the `db_user` and `db_pass` lines next to the two keys:

   ```bash
   cp backend/config/local.example.php backend/config/local.php
   ```

   ```php
   return [
       'db_user'     => 'stox',
       'db_pass'     => 'choose-a-password',
       'finnhub_key' => 'PASTE_YOUR_FINNHUB_KEY_HERE',
       'sahmk_key'   => 'PASTE_YOUR_SAHMK_KEY_HERE',
   ];
   ```

   `local.php` is listed in `.gitignore`, so it is not shared.

Then run the demo with `./start-demo.sh` (see Option A below).

## Updating a copy that was set up earlier

The visit counter needs one new table. Run these two statements once in your `stox` database (for
example in phpMyAdmin; on a Mac, run `mariadb stox`, because the `stox` account cannot create tables). Do not re-run all of `install.sql` for this: it
would add back any sample holdings you deleted.

```sql
CREATE TABLE IF NOT EXISTS site_visits (id TINYINT UNSIGNED NOT NULL PRIMARY KEY, total BIGINT UNSIGNED NOT NULL) ENGINE=InnoDB;
INSERT IGNORE INTO site_visits (id, total) VALUES (1, 0);
```

## Set up the login (Firebase)

The login uses [Firebase Authentication](https://firebase.google.com/), as in the course notes
(React notes, slides 49-60). There is no sign-up page: you create the accounts yourself, so nobody
else can register. Do this once:

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com/).
2. **Project settings > Your apps:** register a web app and copy its `firebaseConfig` object.
3. **Authentication > Sign-in method:** enable **Email/Password**.
4. **Authentication > Users > Add user:** create your account (an email and a password).
5. Paste the config values into `frontend/src/firebase.js`, then rebuild (`./start-demo.sh` or
   `start-demo.ps1` does this for you). Until you do, the login page says "Firebase is not set up yet".

The Firebase config only identifies your project to the browser, so it is committed with the code.
Who may sign in is decided by the accounts you create in the console.

> **Warning:** the login hides the React pages, but it does not decide whose data you see.
> - **Everyone who logs in shares one portfolio.** The `holdings` table has no user column, so a
>   second account sees, edits and deletes the same holdings as the first.
> - **The PHP API is not protected.** Anyone who knows the address can still call
>   `/api/holdings.php` directly.
>
> Fixing both would need the server to check who is calling and store a user with each holding. That is
> not built, so use one shared portfolio (for example a single demo account).

## Run it

### Option A: the demo (one address, easiest)

From the `stox-web` folder:

```powershell
powershell -ExecutionPolicy Bypass -File .\start-demo.ps1 -NoTunnel
```

It builds the React app, starts MariaDB if needed, and serves the app and the API together at
**http://localhost:8000**. Stop it with:

```powershell
powershell -ExecutionPolicy Bypass -File .\stop-demo.ps1
```

> Windows normally blocks scripts ("running scripts is disabled on this system"). The
> `-ExecutionPolicy Bypass` part allows these scripts for that one run only, and changes no setting.
> That is why the commands are written this way instead of `.\start-demo.ps1`.

**On a Mac**, use the shell scripts instead, from the `stox-web` folder:

```bash
./start-demo.sh --no-tunnel
```

```bash
./stop-demo.sh
```

### Option B: development mode (React reloads as you edit)

Use three windows. MariaDB must be running first (step 2 above).

```powershell
# window 1, from the stox-web folder: the PHP API
C:\xampp\php\php.exe -S localhost:8000 -t backend

# window 2, from stox-web\frontend: the React app
npm run dev
```

On a Mac, window 1 is `php -S localhost:8000 -t backend` (PHP from Homebrew is already on your PATH).

Open the address Vite prints (usually http://localhost:5173). Vite forwards `/api/*` to the PHP server.

### Present it with ngrok

GitHub Pages cannot run PHP or a database, so the project is shown from your own computer and
[ngrok](https://ngrok.com/) gives it a public link. After installing ngrok and running
`ngrok config add-authtoken YOUR_TOKEN` once, run:

```powershell
powershell -ExecutionPolicy Bypass -File .\start-demo.ps1
```

It prints the public link. When you finish, stop everything (this also closes the public link):

```powershell
powershell -ExecutionPolicy Bypass -File .\stop-demo.ps1
```

On a Mac the same two steps are:

```bash
./start-demo.sh
```

```bash
./stop-demo.sh
```

> **Warning:** while the link is up, anyone who has it can add, edit and delete holdings and use your
> Finnhub and Sahmk request limits, because the API itself has no login (the login page only protects the React pages). Share it only while presenting. The free
> ngrok plan shows a "Visit Site" page on the first visit, and the link changes every time.

## Live prices

Prices come from two services **through PHP**, so your keys never reach the browser:

| Market | Service | Notes |
|---|---|---|
| US | [Finnhub](https://finnhub.io/) | Saved for 5 minutes |
| Saudi (Tadawul) | [Sahmk](https://www.sahmk.sa/api-docs.md) | The free plan allows **100 requests a day** and delays prices about 15 minutes, so they are saved for 15 minutes and marked "(delayed)" |

- Reloading the page or pressing **Refresh prices** reuses a saved price until it expires, so the free
  request limits are not used up.
- If a service fails, the last saved price is shown marked "(saved)", with the reason on hover. If
  nothing is saved, the price shows "n/a" and a warning explains why.
- A failure that affects every stock of one market (no key, rejected key, rate limit, service down)
  stops the rest of that market's requests, so an outage costs one wait, not one per stock. The other
  market is not affected.
- The Sahmk key is sent in a request header, never in the web address.

## API

The PHP API returns JSON. In the demo it lives under `/api/`; in development mode use
`/controllers/` on port 8000.

| Method | URL | Action | Success |
|---|---|---|---|
| GET | `holdings.php` | list holdings | 200 |
| POST | `holdings.php` | add a purchase (JSON body) | 201 |
| PUT | `holdings.php?id=3` | correct quantity and price (JSON body) | 200 |
| DELETE | `holdings.php?id=3` | delete a holding | 200 |
| GET | `prices.php` | current price of every stock, keyed `MARKET:TICKER` | 200 |
| GET | `suggestions.php?q=nvi` | up to 8 matching stocks from the CSV lists | 200 |
| GET | `visits.php` | total number of visits | 200 |
| POST | `visits.php` | count one visit and return the total | 200 |

Errors: 400 (bad id or body), 404 (no such holding), 405 (method), 422 (invalid fields), 500.

The market must match the ticker: a ticker made only of digits belongs to `Tadawul`, any other ticker to
`US`. The server rejects a purchase with the wrong market (422).

Try it from PowerShell while the demo is running:

```powershell
Invoke-RestMethod http://localhost:8000/api/holdings.php
Invoke-RestMethod http://localhost:8000/api/holdings.php -Method Post -ContentType 'application/json' `
  -Body '{"ticker":"AAPL","market":"US","quantity":"5","price":"200"}'
```

On a Mac you can use `curl` instead:

```bash
curl http://localhost:8000/api/holdings.php
curl -X POST http://localhost:8000/api/holdings.php -H 'Content-Type: application/json' \
  -d '{"ticker":"AAPL","market":"US","quantity":"5","price":"200"}'
```

Buying AAPL again raises the quantity and recalculates the weighted average price. For example, the
sample row (10 shares at 150) plus 5 at 200 becomes 15 shares at 166.6667.

## Pages

| Address | Page |
|---|---|
| `/` | Dashboard: holdings, prices, profit/loss, search and sort. `/?portfolio=us` and `/?portfolio=tadawul` show one market |
| `/add` | Add a purchase, with search suggestions |
| `/holdings/:id` | Details for one holding |
| `/login` | Log in (public). Visitors who are not logged in are sent here from every private page |
| `/about` | About stoX (public) |

## Folder layout

```
stox-web/
  backend/
    config/config.php         settings (env vars override defaults, local.php overrides both)
    config/local.example.php  copy to local.php and add your Finnhub and Sahmk keys
    data/stocks-us.csv        US stock list for the search suggestions
    data/stocks-tadawul.csv   Saudi stock list for the search suggestions
    models/Database.php       PDO connection
    models/HoldingModel.php   all SQL for the holdings table
    models/PriceModel.php     saved prices (price_cache table)
    models/VisitModel.php     visit count (site_visits table)
    models/FinnhubClient.php  asks Finnhub for a US price
    models/SahmkClient.php    asks Sahmk for a Saudi price
    models/PriceException.php the errors the two price clients raise
    models/StockCatalog.php   searches the CSV lists and decides a ticker's market
    controllers/holdings.php  list, add, edit, delete (validation + JSON responses)
    controllers/prices.php    current prices for the whole portfolio
    controllers/suggestions.php  search suggestions
    controllers/visits.php    visit counter
    controllers/respond.php   shared JSON response helper
    router.php                demo router: serves the built React app and the API on one address
  database/install.sql        creates the database, tables and sample rows
  docs/screenshots/           the pictures used in this README
  frontend/                   React app (Vite)
    src/App.jsx               routes (React Router)
    src/pages/                Dashboard, AddHolding, HoldingDetail, Login, About, NotFound
    src/components/           Layout, ThemeToggle, HoldingForm, StockSearch (suggestions box), HoldingsTable,
                              HoldingRow, SummaryCards, AllocationChart, PnlChart,
                              PriceDisplay, PnlDisplay, FormField
    src/contexts/             HoldingsContext (shared portfolio and price state),
                              AuthContext (who is logged in)
    src/firebase.js           your Firebase config
    src/components/ProtectedRoute.jsx  sends visitors who are not logged in to /login
    src/validation.js         client-side form validation
    src/format.js             money formatting and profit/loss maths
    src/insights.js           the numbers behind the summary cards and charts
    src/api.js                calls to the PHP API
  start-demo.ps1, stop-demo.ps1   start and stop the demo (and the ngrok link) on Windows
  start-demo.sh, stop-demo.sh     the same for macOS
```

## Limits and notes

- This setup is for your own computer. The login page only protects the React pages, not the PHP API, and all accounts share one portfolio. With XAMPP it uses the default passwordless
  `root` database account (on a Mac, the `stox` account from the macOS steps), so do not host it on
  the internet as it is.
- API keys stay in PHP, never in the React code.
- Search suggestions: digits search the Saudi list, letters search both lists, so a Saudi company
  can be found by its name (for example "saudi" or "aramco"). The box accepts English letters, digits
  and a few symbols only; other characters, such as Arabic letters, are removed. Only tickers found in
  the two lists can be added, so a made-up ticker such as 22222 is refused; a very new listing that is
  missing from the lists cannot be added until the list is updated.
- The two stock lists are static CSV files, so very new listings may be missing from the suggestions.
- Check Sahmk's [commercial usage policy](https://www.sahmk.sa/en/legal/commercial-usage) before
  showing its prices to other people (for example through the public ngrok link).
- Credit: stoX began as a Java desktop project for CPIT-252, built with Yazan Alyami and Khalid Shubayli.
