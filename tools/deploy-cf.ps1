# 一键部署站点到 Cloudflare Pages（site.liuzifeng.top）
# 依赖：本机 runtime\node.exe + 已安装的 wrangler（%TEMP%\wr10）
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$siteDir = Join-Path $root 'docs\site'
$runtime = Join-Path $env:LOCALAPPDATA 'Programs\Excαlibur\runtime'
$node = Join-Path $runtime 'node.exe'
$wrangler = Join-Path $env:TEMP 'wr10\node_modules\wrangler\bin\wrangler.js'

if (-not (Test-Path $node)) { Write-Host "[x] 找不到 node.exe: $node" -ForegroundColor Red; exit 1 }
if (-not (Test-Path $wrangler)) { Write-Host "[x] 找不到 wrangler: $wrangler" -ForegroundColor Red; exit 1 }

$token = $env:CLOUDFLARE_API_TOKEN
if (-not $token) {
    $tf = Join-Path $env:LOCALAPPDATA 'Excαlibur\cloudflare-token.txt'
    if (Test-Path $tf) { $token = (Get-Content $tf -Raw).Trim() }
}
if (-not $token) { Write-Host '[x] 找不到 Cloudflare Token' -ForegroundColor Red; exit 1 }

$env:CLOUDFLARE_API_TOKEN = $token
$env:CLOUDFLARE_ACCOUNT_ID = '17cd71e859ae04fe393fd4ff327af983'
$env:PATH = "$runtime;$env:PATH"

Push-Location $siteDir
try {
    & $node $wrangler pages deploy . --project-name=excalibur-site --branch=main --commit-dirty=true
} finally {
    Pop-Location
}

Start-Sleep -Seconds 3
foreach ($u in @('https://site.liuzifeng.top/','https://site.liuzifeng.top/excalibur/','https://site.liuzifeng.top/manosaba/')) {
    try {
        $r = Invoke-WebRequest -Uri $u -Method Head -TimeoutSec 15 -UseBasicParsing
        Write-Host ('    ' + $r.StatusCode + '  ' + $u) -ForegroundColor DarkGray
    } catch {
        Write-Host ('    [x] ' + $u + ' -> ' + $_.Exception.Message) -ForegroundColor Yellow
    }
}
