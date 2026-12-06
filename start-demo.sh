#!/usr/bin/env bash
# Starts the stoX demo on ONE address (http://localhost:8000) and, unless
# --no-tunnel is given, opens a public ngrok link to it. macOS version of start-demo.ps1.
#
#   ./start-demo.sh               local + public ngrok link
#   ./start-demo.sh --no-tunnel   local only
#
# Needs PHP and MariaDB from Homebrew (brew install php mariadb) and ngrok for the link.
# Stop everything with: ./stop-demo.sh
#
# WARNING: while the ngrok link is up, anyone who has it can add, edit and delete
# holdings and use your Finnhub request limit (there is no login yet).
# Share the link only while you are presenting, then stop the demo.

set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
brew_prefix="$(brew --prefix 2>/dev/null || echo /opt/homebrew)"
logs="$root/.demo-logs"   # *.log files are ignored by git
no_tunnel=false

for arg in "$@"; do
    case "$arg" in
        --no-tunnel) no_tunnel=true ;;
        *) echo "Unknown option: $arg (only --no-tunnel is supported)" >&2; exit 1 ;;
    esac
done

port_in_use() {
    lsof -iTCP:"$1" -sTCP:LISTEN -n -P >/dev/null 2>&1
}

wait_port() {   # wait_port PORT SECONDS NAME
    for ((i = 0; i < $2; i++)); do
        port_in_use "$1" && return 0
        sleep 1
    done
    echo "$3 did not start on port $1 within $2 seconds. See $logs" >&2
    exit 1
}

command -v php >/dev/null || { echo "php not found. Run: brew install php" >&2; exit 1; }

if [[ ! -f "$root/backend/config/local.php" ]]; then
    echo "Warning: backend/config/local.php is missing, so prices will show n/a and the database login will fail." >&2
    echo "         Copy local.example.php to local.php and add your keys." >&2
fi

mkdir -p "$logs"

echo "1/4 Building the React app..."
if ! (cd "$root/frontend" && npm run build >"$logs/build.log" 2>&1); then
    echo "The React build failed. See $logs/build.log" >&2
    exit 1
fi

echo "2/4 Starting the database..."
if port_in_use 3306; then
    echo "    (MariaDB is already running)"
else
    command -v mariadbd-safe >/dev/null || [[ -x "$brew_prefix/opt/mariadb/bin/mariadbd-safe" ]] \
        || { echo "MariaDB not found. Run: brew install mariadb" >&2; exit 1; }
    nohup "$brew_prefix/opt/mariadb/bin/mariadbd-safe" --datadir="$brew_prefix/var/mysql" \
        >"$logs/mariadb.log" 2>&1 &
    wait_port 3306 30 "MariaDB"
fi

echo "3/4 Starting the app on http://localhost:8000 ..."
if port_in_use 8000; then
    # Reuse a stoX server that is already running; refuse if something else owns the port.
    if curl -s --max-time 2 http://localhost:8000/api/holdings.php | grep -q '"holdings"'; then
        echo "    (the stoX app is already running on port 8000)"
    else
        echo "Port 8000 is used by something else. Run ./stop-demo.sh or close that program first." >&2
        exit 1
    fi
else
    nohup php -S localhost:8000 -t "$root/frontend/dist" "$root/backend/router.php" \
        >"$logs/php.log" 2>&1 &
    wait_port 8000 15 "The PHP server"
fi

public_url=""
if ! $no_tunnel; then
    echo "4/4 Opening the ngrok tunnel..."
    command -v ngrok >/dev/null || { echo "ngrok not found. Run: brew install ngrok" >&2; exit 1; }
    if port_in_use 4040; then
        echo "    (ngrok is already running)"
    else
        nohup ngrok http 8000 >"$logs/ngrok.log" 2>&1 &
    fi
    for ((i = 0; i < 20; i++)); do
        public_url="$(curl -s --max-time 2 http://127.0.0.1:4040/api/tunnels 2>/dev/null \
            | grep -o 'https://[^"]*' | head -n 1 || true)"
        [[ -n "$public_url" ]] && break
        sleep 1
    done
fi

echo
echo "Local link:  http://localhost:8000"
if $no_tunnel; then
    echo "Public link: (none, started with --no-tunnel)"
elif [[ -n "$public_url" ]]; then
    echo "Public link: $public_url"
    echo "ngrok status page: http://127.0.0.1:4040"
    echo '(ngrok shows a "Visit Site" warning page the first time. That is normal on the free plan.)'
else
    echo "Public link: (ngrok did not report one)" >&2
    echo "Check that you ran: ngrok config add-authtoken YOUR_TOKEN" >&2
    echo "Its error message is in $logs/ngrok.log" >&2
fi
echo
echo "Stop everything with ./stop-demo.sh"
