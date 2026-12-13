param([switch]$NoBrowser)

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$runtime = Join-Path $root '.stox-final'
$data = Join-Path $runtime 'data'
$frontend = Join-Path $root 'frontend'
$mysqlBin = 'C:\xampp\mysql\bin'
$site = 'http://localhost:5175'
$api = 'http://127.0.0.1:8002'
$dbPort = 3308
$started = @()

function Test-Port([string]$Address, [int]$Port) {
    $ip = [Net.IPAddress]::Parse($Address)
    $client = New-Object Net.Sockets.TcpClient($ip.AddressFamily)
    try {
        $client.Connect($ip, $Port)
        return $true
    } catch [Net.Sockets.SocketException] {
        return $false
    } finally {
        $client.Dispose()
    }
}

function Wait-Service([scriptblock]$Check, $Process, [string]$Name) {
    for ($i = 0; $i -lt 45; $i++) {
        if ($Process.HasExited) { throw "$Name exited. Check the logs in $runtime." }
        try { if (& $Check) { return } } catch { }
        Start-Sleep -Seconds 1
    }
    throw "$Name did not become ready. Check the logs in $runtime."
}

function Start-ServiceProcess($Executable, $Arguments, $Directory, $Name) {
    Start-Process -FilePath $Executable -ArgumentList $Arguments -WorkingDirectory $Directory `
        -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $runtime "$Name.log") `
        -RedirectStandardError (Join-Path $runtime "$Name-error.log")
}

try {
    $pidFile = Join-Path $runtime 'mariadb.pid'
    $dbRunning = Test-Port '127.0.0.1' $dbPort
    $apiRunning = Test-Port '127.0.0.1' 8002
    $viteRunning = (Test-Port '::1' 5175) -or (Test-Port '127.0.0.1' 5175)
    if ($dbRunning -or $apiRunning -or $viteRunning) {
        $stateFile = Join-Path $runtime 'services.json'
        $owned = $false
        if (Test-Path -LiteralPath $stateFile) {
            $state = Get-Content -LiteralPath $stateFile -Raw | ConvertFrom-Json
            $owned = @($state | Where-Object {
                $service = Get-Process -Id $_.id -ErrorAction SilentlyContinue
                $service -and $service.StartTime.ToFileTimeUtc().ToString() -eq $_.started
            }).Count -eq 3
        }
        if (-not ($owned -and $dbRunning -and $apiRunning -and $viteRunning)) {
            throw 'A Final service port is occupied (5175, 8002 or 3308).'
        }
    } else {
        $node = (Get-Command node.exe).Source
        $vite = Join-Path $frontend 'node_modules\vite\bin\vite.js'
        if (-not (Test-Path -LiteralPath $vite)) { throw 'Run npm ci in the frontend directory first.' }
        New-Item -ItemType Directory -Path $runtime -Force | Out-Null
        if (-not (Test-Path -LiteralPath (Join-Path $data 'mysql'))) {
            & "$mysqlBin\mariadb-install-db.exe" "--datadir=$data" "--port=$dbPort"
            if ($LASTEXITCODE -ne 0) { throw 'MariaDB initialization failed.' }
        }

        $env:STOX_DB_HOST = '127.0.0.1'
        $env:STOX_DB_PORT = "$dbPort"
        $env:STOX_DB_NAME = 'stox'
        $env:STOX_DB_USER = 'root'
        Remove-Item Env:STOX_DB_PASS -ErrorAction SilentlyContinue
        $env:STOX_DEV_API_URL = $api
        $env:NODE_ENV = 'development'

        $db = Start-ServiceProcess "$mysqlBin\mysqld.exe" @('--no-defaults', "--datadir=`"$data`"", "--port=$dbPort", '--bind-address=127.0.0.1', "--pid-file=`"$pidFile`"", '--console') $runtime 'mariadb'
        $started += $db
        Wait-Service { Test-Port '127.0.0.1' $dbPort } $db 'MariaDB'

        $installed = Join-Path $runtime 'schema-installed'
        if (-not (Test-Path -LiteralPath $installed)) {
            Get-Content -LiteralPath (Join-Path $root 'database\install.sql') -Raw |
                & "$mysqlBin\mysql.exe" --no-defaults --protocol=TCP --host=127.0.0.1 "--port=$dbPort" --user=root
            if ($LASTEXITCODE -ne 0) { throw 'The Final database schema could not be installed.' }
            New-Item -ItemType File -Path $installed | Out-Null
        }

        $php = Start-ServiceProcess 'C:\xampp\php\php.exe' @('-S', '127.0.0.1:8002', '-t', 'frontend/public', 'backend/router.php') $root 'php'
        $started += $php
        Wait-Service { (Invoke-WebRequest -UseBasicParsing "$api/api/holdings.php" -TimeoutSec 2).StatusCode -eq 200 } $php 'PHP and MariaDB'

        $web = Start-ServiceProcess $node @("`"$vite`"", '--host', 'localhost', '--port', '5175', '--strictPort', '--mode', 'development') $frontend 'vite'
        $started += $web
        Wait-Service { (Invoke-WebRequest -UseBasicParsing $site -TimeoutSec 2).StatusCode -eq 200 } $web 'Vite'
        $started | ForEach-Object { @{ id = $_.Id; started = $_.StartTime.ToFileTimeUtc().ToString() } } |
            ConvertTo-Json | Set-Content -LiteralPath (Join-Path $runtime 'services.json')
    }
} catch {
    $started | Where-Object { -not $_.HasExited } | Stop-Process
    throw
}

Write-Host "stoX Final is running at $site"
if (-not $NoBrowser) { Start-Process $site }
