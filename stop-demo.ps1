# Stops everything started by start-demo.ps1: the ngrok tunnel, the PHP server and MariaDB.

Get-Process -Name ngrok -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Write-Host 'ngrok stopped (the public link no longer works).'

Get-NetTCPConnection -LocalPort 8000 -State Listen -ErrorAction SilentlyContinue |
    ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
Write-Host 'PHP server stopped.'

if (Get-NetTCPConnection -LocalPort 3306 -State Listen -ErrorAction SilentlyContinue) {
    & 'C:\xampp\mysql\bin\mysqladmin.exe' -u root shutdown
    Write-Host 'MariaDB stopped.'
}
