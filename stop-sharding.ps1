Write-Host "Stopping MongoDB sharded cluster..."

$processes = Get-Process mongod, mongos -ErrorAction SilentlyContinue

if ($processes) {
    try {
        $count = $processes.Count
        $processes | Stop-Process -Force -ErrorAction Stop
        Write-Host "Stopped $count MongoDB processes via Stop-Process."
    }
    catch {
        Write-Host "Stop-Process failed (access denied?). Using taskkill..."
        taskkill /F /IM mongod.exe  2>$null | Out-Null
        taskkill /F /IM mongos.exe  2>$null | Out-Null
        Write-Host "mongod/mongos killed via taskkill."
    }
}
else {
    Write-Host "No mongod/mongos processes found."
}

Write-Host "Cluster stopped."
