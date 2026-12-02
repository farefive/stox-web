# Starts the stoX demo on ONE address (http://localhost:8000) and, unless
# -NoTunnel is given, opens a public ngrok link to it.
#
#   powershell -ExecutionPolicy Bypass -File .\start-demo.ps1             local + public ngrok link
#   powershell -ExecutionPolicy Bypass -File .\start-demo.ps1 -NoTunnel   local only
#
# (The -ExecutionPolicy Bypass part is needed because Windows blocks scripts by default.
#  It applies to this one run only.)
# Stop everything with: powershell -ExecutionPolicy Bypass -File .\stop-demo.ps1
#
# WARNING: while the ngrok link is up, anyone who has it can add, edit and delete
# holdings and use your Finnhub request limit (there is no login yet).
# Share the link only while you are presenting, then run stop-demo.ps1.

param([switch]$NoTunnel)

$ErrorActionPreference = 'Stop'
$root  = $PSScriptRoot
$xampp = 'C:\xampp'

function Test-Port([int]$Port) {
    [bool](Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue)
}

function Wait-Port([int]$Port, [int]$Seconds, [string]$Name) {
    for ($i = 0; $i -lt $Seconds; $i++) {
        if (Test-Port $Port) { return }
        Start-Sleep -Seconds 1
    }
    throw "$Name did not start on port $Port within $Seconds seconds."
}

if (-not (Test-Path "$root\backend\config\local.php")) {
    Write-Warning 'backend\config\local.php is missing, so prices will show n/a. Copy local.example.php to local.php and add your Finnhub key.'
}

Write-Host '1/4 Building the React app...'
Push-Location "$root\frontend"
try {
    npm run build | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'The React build failed. Run "npm run build" in the frontend folder to see why.' }
} finally {
    Pop-Location
}

Write-Host '2/4 Starting the database...'
if (Test-Port 3306) {
    Write-Host '    (MariaDB is already running)'
} else {
    Start-Process -FilePath "$xampp\mysql\bin\mysqld.exe" `
        -ArgumentList "--defaults-file=`"$xampp\mysql\bin\my.ini`"", '--console' -WindowStyle Minimized
    Wait-Port 3306 30 'MariaDB'
}

Write-Host '3/4 Starting the app on http://localhost:8000 ...'
if (Test-Port 8000) { throw 'Port 8000 is already in use. Run .\stop-demo.ps1 first.' }
Start-Process -FilePath "$xampp\php\php.exe" `
    -ArgumentList '-S', 'localhost:8000', '-t', "`"$root\frontend\dist`"", "`"$root\backend\router.php`"" `
    -WindowStyle Minimized
Wait-Port 8000 15 'The PHP server'
Write-Host '    Local address: http://localhost:8000'

if ($NoTunnel) {
    Write-Host 'Done (no tunnel). Stop with .\stop-demo.ps1'
    return
}

Write-Host '4/4 Opening the ngrok tunnel...'
Start-Process -FilePath 'ngrok' -ArgumentList 'http', '8000' -WindowStyle Minimized

$publicUrl = $null
for ($i = 0; $i -lt 20 -and -not $publicUrl; $i++) {
    Start-Sleep -Seconds 1
    try {
        $tunnels = (Invoke-RestMethod 'http://127.0.0.1:4040/api/tunnels' -TimeoutSec 2).tunnels
        $publicUrl = ($tunnels | Where-Object { $_.public_url -like 'https://*' } | Select-Object -First 1).public_url
    } catch { }
}

if ($publicUrl) {
    Write-Host ''
    Write-Host "Public link: $publicUrl" -ForegroundColor Green
    Write-Host '(ngrok shows a "Visit Site" warning page the first time. That is normal on the free plan.)'
} else {
    Write-Warning 'ngrok did not report a public link. Check that you ran: ngrok config add-authtoken YOUR_TOKEN'
    Write-Warning 'You can also open the ngrok window to see its error message.'
}
Write-Host 'Stop everything with .\stop-demo.ps1'
