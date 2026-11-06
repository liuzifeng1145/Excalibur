#!/usr/bin/env pwsh
# 把 docs/site 同步到运行时目录，并验证线上地址
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$src  = Join-Path $root 'docs\site'
$dst  = Join-Path $env:LOCALAPPDATA 'Programs\Excαlibur\runtime\sites'

if (-not (Test-Path $src)) {
    Write-Host '[x] 找不到 docs\site' -ForegroundColor Red
    exit 1
}

if (Test-Path $dst) {
    Remove-Item $dst -Recurse -Force -ErrorAction SilentlyContinue
}
New-Item -ItemType Directory -Path $dst -Force | Out-Null
Copy-Item (Join-Path $src '*') $dst -Recurse -Force

$count = (Get-ChildItem $dst -Recurse -File | Measure-Object).Count
Write-Host "[ok] 已同步 $count 个文件" -ForegroundColor Green
Write-Host "     $dst" -ForegroundColor DarkGray

# 确保静态服务在跑
$listening = Get-NetTCPConnection -LocalPort 8090 -State Listen -ErrorAction SilentlyContinue
if (-not $listening) {
    $node = Join-Path $env:LOCALAPPDATA 'Programs\Excαlibur\runtime\node.exe'
    $mjs  = Join-Path $env:LOCALAPPDATA 'Programs\Excαlibur\runtime\sites.mjs'
    if ((Test-Path $node) -and (Test-Path $mjs)) {
        Start-Process -FilePath $node -ArgumentList "`"$mjs`"", "`"$dst`"", '8090' -WindowStyle Hidden
        Start-Sleep -Seconds 2
        Write-Host '[ok] 已启动静态服务 :8090' -ForegroundColor Green
    } else {
        Write-Host '[!] 未找到 node.exe / sites.mjs，跳过启动' -ForegroundColor Yellow
    }
}

Start-Sleep -Milliseconds 300
$urls = @(
    'https://site.liuzifeng.top/',
    'https://site.liuzifeng.top/home/',
    'https://site.liuzifeng.top/manosaba/'
)
foreach ($u in $urls) {
    try {
        $r = Invoke-WebRequest -Uri $u -Method Head -TimeoutSec 12 -UseBasicParsing
        Write-Host ("    {0}  {1}" -f $r.StatusCode, $u) -ForegroundColor DarkGray
    } catch {
        Write-Host ("    [x] {0} : {1}" -f $u, $_.Exception.Message) -ForegroundColor Yellow
    }
}
