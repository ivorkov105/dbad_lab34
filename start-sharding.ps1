$mongoShell = "mongosh"

$basePath = ".\mongodb"

Write-Host "========================================"
Write-Host "  Starting MongoDB sharded cluster"
Write-Host "========================================"
Write-Host ""

Write-Host "[1/5] Preparing data directories..."

Remove-Item -Recurse -Force -ErrorAction SilentlyContinue $basePath
New-Item -ItemType Directory -Force -Path "$basePath\config"  | Out-Null
New-Item -ItemType Directory -Force -Path "$basePath\shard1"  | Out-Null
New-Item -ItemType Directory -Force -Path "$basePath\shard2"  | Out-Null
New-Item -ItemType Directory -Force -Path "$basePath\shard3"  | Out-Null
New-Item -ItemType Directory -Force -Path "$basePath\shard4"  | Out-Null

Write-Host "   Directories created."
Write-Host ""

Write-Host "[2/5] Starting mongod instances..."

Start-Process -FilePath "mongod" -ArgumentList @(
    "--configsvr",
    "--replSet", "configRS",
    "--port", "27019",
    "--dbpath", "$basePath\config",
    "--bind_ip", "localhost",
    "--logpath", "$basePath\config.log"
) -WindowStyle Hidden
Write-Host "   Config server started on 27019"

Start-Process -FilePath "mongod" -ArgumentList @(
    "--shardsvr",
    "--replSet", "shard1RS",
    "--port", "27001",
    "--dbpath", "$basePath\shard1",
    "--bind_ip", "localhost",
    "--logpath", "$basePath\shard1.log"
) -WindowStyle Hidden
Write-Host "   Shard1 started on 27001"

Start-Process -FilePath "mongod" -ArgumentList @(
    "--shardsvr",
    "--replSet", "shard2RS",
    "--port", "27002",
    "--dbpath", "$basePath\shard2",
    "--bind_ip", "localhost",
    "--logpath", "$basePath\shard2.log"
) -WindowStyle Hidden
Write-Host "   Shard2 started on 27002"

Start-Process -FilePath "mongod" -ArgumentList @(
    "--shardsvr",
    "--replSet", "shard3RS",
    "--port", "27003",
    "--dbpath", "$basePath\shard3",
    "--bind_ip", "localhost",
    "--logpath", "$basePath\shard3.log"
) -WindowStyle Hidden
Write-Host "   Shard3 started on 27003"

Start-Process -FilePath "mongod" -ArgumentList @(
    "--shardsvr",
    "--replSet", "shard4RS",
    "--port", "27004",
    "--dbpath", "$basePath\shard4",
    "--bind_ip", "localhost",
    "--logpath", "$basePath\shard4.log"
) -WindowStyle Hidden
Write-Host "   Shard4 started on 27004"

Write-Host ""
Write-Host "[3/5] Waiting 10 seconds for instances to start..."
Start-Sleep -Seconds 10

Write-Host ""
Write-Host "[4/5] Initializing replica sets..."

@'
rs.initiate({
  _id: "configRS",
  configsvr: true,
  members: [{ _id: 0, host: "localhost:27019" }]
})
'@ | Out-File -FilePath "$basePath\init-config.js" -Encoding ASCII

& $mongoShell --quiet --port 27019 "$basePath\init-config.js" 2>&1 | Out-Null
Write-Host "   configRS initiated."
Start-Sleep -Seconds 3

@'
rs.initiate({
  _id: "shard1RS",
  members: [{ _id: 0, host: "localhost:27001" }]
})
'@ | Out-File -FilePath "$basePath\init-s1.js" -Encoding ASCII
& $mongoShell --quiet --port 27001 "$basePath\init-s1.js" 2>&1 | Out-Null

@'
rs.initiate({
  _id: "shard2RS",
  members: [{ _id: 0, host: "localhost:27002" }]
})
'@ | Out-File -FilePath "$basePath\init-s2.js" -Encoding ASCII
& $mongoShell --quiet --port 27002 "$basePath\init-s2.js" 2>&1 | Out-Null

@'
rs.initiate({
  _id: "shard3RS",
  members: [{ _id: 0, host: "localhost:27003" }]
})
'@ | Out-File -FilePath "$basePath\init-s3.js" -Encoding ASCII
& $mongoShell --quiet --port 27003 "$basePath\init-s3.js" 2>&1 | Out-Null

@'
rs.initiate({
  _id: "shard4RS",
  members: [{ _id: 0, host: "localhost:27004" }]
})
'@ | Out-File -FilePath "$basePath\init-s4.js" -Encoding ASCII
& $mongoShell --quiet --port 27004 "$basePath\init-s4.js" 2>&1 | Out-Null

Write-Host "   All shard replica sets initiated."
Start-Sleep -Seconds 8

Write-Host ""
Write-Host "[5/5] Starting mongos router..."

Start-Process -FilePath "mongos" -ArgumentList @(
    "--configdb", "configRS/localhost:27019",
    "--port", "27017",
    "--bind_ip", "localhost",
    "--logpath", "$basePath\mongos.log"
) -WindowStyle Hidden

Write-Host "   mongos started on 27017."
Start-Sleep -Seconds 5

Write-Host ""
Write-Host "Configuring sharding..."

@'
sh.addShard("shard1RS/localhost:27001");
sh.addShard("shard2RS/localhost:27002");
sh.addShard("shard3RS/localhost:27003");
sh.addShard("shard4RS/localhost:27004");

sh.enableSharding("meteor");

sh.shardCollection("meteor.sales",      { shop_id: 1 });
sh.shardCollection("meteor.inventory",  { shop_id: 1, product_id: 1 });

sh.shardCollection("meteor.shops",      { _id: "hashed" });
sh.shardCollection("meteor.products",   { _id: "hashed" });
sh.shardCollection("meteor.employees",  { _id: "hashed" });
sh.shardCollection("meteor.passports",  { _id: "hashed" });
sh.shardCollection("meteor.departments",{ _id: "hashed" });
'@ | Out-File -FilePath "$basePath\setup-sharding.js" -Encoding ASCII

& $mongoShell --quiet --port 27017 "$basePath\setup-sharding.js" 2>&1 | Out-Null
Start-Sleep -Seconds 2

Write-Host ""
Write-Host "========================================"
Write-Host "  Sharding cluster is up and configured."
Write-Host "========================================"
Write-Host ""

Write-Host "Running MongoDB processes:"
Get-Process mongod, mongos -ErrorAction SilentlyContinue | Format-Table ProcessName, Id

Write-Host ""
Write-Host "Router (mongos):   localhost:27017"
Write-Host "Config server:     localhost:27019"
Write-Host "Shard1 (shard1RS): localhost:27001"
Write-Host "Shard2 (shard2RS): localhost:27002"
Write-Host "Shard3 (shard3RS): localhost:27003"
Write-Host "Shard4 (shard4RS): localhost:27004"
Write-Host ""
Write-Host "To stop cluster: .\stop-sharding.ps1"
Write-Host ""
