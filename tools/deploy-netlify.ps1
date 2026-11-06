# 一键部署站点到 Netlify（site.liuzifeng.top）
# Token 来源优先级：环境变量 NETLIFY_AUTH_TOKEN → %LOCALAPPDATA%\Excαlibur\netlify-token.txt
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$siteDir = Join-Path $root 'docs\site'
$zipPath = Join-Path $env:TEMP 'excalibur-site-deploy.zip'
$siteId = 'f8bc3cee-426c-45d9-b47e-11f687e9436d'

$token = $env:NETLIFY_AUTH_TOKEN
if (-not $token) {
    $tf = Join-Path $env:LOCALAPPDATA 'Excαlibur\netlify-token.txt'
    if (Test-Path $tf) { $token = (Get-Content $tf -Raw).Trim() }
}
if (-not $token) {
    Write-Host '[x] 找不到 Netlify Token（环境变量 NETLIFY_AUTH_TOKEN 或本地 token 文件）' -ForegroundColor Red
    exit 1
}

if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
# 注意：不能用 Compress-Archive —— 它会写入反斜杠路径，Netlify 会当成文件名的一部分导致子目录 404
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::Open($zipPath, 'Create')
try {
    $base = (Resolve-Path $siteDir).Path
    Get-ChildItem $siteDir -Recurse -File | ForEach-Object {
        $rel = $_.FullName.Substring($base.Length + 1).Replace([char]92, '/')
        [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $_.FullName, $rel, [System.IO.Compression.CompressionLevel]::Optimal)
    }
} finally { $zip.Dispose() }
$size = [math]::Round((Get-Item $zipPath).Length / 1KB)
Write-Host "[ok] 打包完成 $size KB（正斜杠路径）" -ForegroundColor Green

$headers = @{ Authorization = "Bearer $token"; 'Content-Type' = 'application/zip' }
$bytes = [System.IO.File]::ReadAllBytes($zipPath)
$r = Invoke-RestMethod -Uri "https://api.netlify.com/api/v1/sites/$siteId/deploys" -Method Post -Headers $headers -Body $bytes
Write-Host ("[ok] 部署已提交 id=" + $r.id) -ForegroundColor Green

for ($i = 0; $i -lt 20; $i++) {
    Start-Sleep -Seconds 3
    $d = Invoke-RestMethod -Uri "https://api.netlify.com/api/v1/sites/$siteId/deploys/$($r.id)" -Headers @{ Authorization = "Bearer $token" }
    if ($d.state -eq 'ready') {
        Write-Host '[ok] 部署完成' -ForegroundColor Green
        break
    }
    if ($d.state -eq 'error') {
        Write-Host '[x] 部署失败' -ForegroundColor Red
        exit 1
    }
}

foreach ($u in @('https://site.liuzifeng.top/','https://site.liuzifeng.top/home/','https://site.liuzifeng.top/manosaba/')) {
    try {
        $res = Invoke-WebRequest -Uri $u -Method Head -TimeoutSec 15 -UseBasicParsing
        Write-Host ('    ' + $res.StatusCode + '  ' + $u) -ForegroundColor DarkGray
    } catch {
        Write-Host ('    [x] ' + $u + ' -> ' + $_.Exception.Message) -ForegroundColor Yellow
    }
}
