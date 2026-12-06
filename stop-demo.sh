#!/usr/bin/env bash
# Stops everything started by start-demo.sh: the ngrok tunnel, the PHP server and MariaDB.

brew_prefix="$(brew --prefix 2>/dev/null || echo /opt/homebrew)"

if pkill -x ngrok 2>/dev/null; then
    echo "ngrok stopped (the public link no longer works)."
else
    echo "ngrok was not running."
fi

php_pids="$(lsof -tiTCP:8000 -sTCP:LISTEN -n -P 2>/dev/null || true)"
if [[ -n "$php_pids" ]]; then
    kill $php_pids
    echo "PHP server stopped."
else
    echo "PHP server was not running."
fi

if lsof -iTCP:3306 -sTCP:LISTEN -n -P >/dev/null 2>&1; then
    # root has no password-less login on Homebrew's MariaDB, so ask the server to shut down
    # as the current macOS user (the account that owns the database folder).
    if "$brew_prefix/bin/mariadb-admin" shutdown 2>/dev/null; then
        echo "MariaDB stopped."
    else
        echo "Could not stop MariaDB. If it was started by 'brew services', run: brew services stop mariadb" >&2
    fi
else
    echo "MariaDB was not running."
fi
