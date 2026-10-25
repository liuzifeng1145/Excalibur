# Excαlibur autostart: relay (node) + cloudflared named tunnel (local config).
# Registered as a logon scheduled task by the installer / setup step.
$ErrorActionPreference = 'Continue'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$node = Join-Path $here 'node.exe'
$server = Join-Path $here 'relay\src\server.mjs'
$dataDir = Join-Path $here 'relay-data'
$portFile = Join-Path $here 'relay-port.txt'
$publicFile = Join-Path $here 'relay-public.txt'
$cfgFile = Join-Path $here 'cloudflared-config.yml'
$cf = Join-Path $here 'cloudflared.exe'
$secretFile = Join-Path $dataDir 'secret.txt'
$log = Join-Path $dataDir 'autostart.log'

# 固定域名隧道的常量：配置文件丢失时用它们自愈重建
$TunnelId = '12b45e8a-8632-44f7-a7e3-f7947090e5f0'
$TunnelHost = 'relay.liuzifeng.top'
$RelayPort = 8787

function Write-Log($msg) {
  try { Add-Content -Path $log -Value ((Get-Date -Format 'yyyy-MM-dd HH:mm:ss') + '  ' + $msg) -Encoding UTF8 } catch { }
}

New-Item -ItemType Directory -Force -Path $dataDir | Out-Null
Write-Log 'autostart begin'

# Stable JWT secret
if (-not (Test-Path $secretFile)) {
  $bytes = New-Object byte[] 32
  $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
  $rng.GetBytes($bytes)
  ($bytes | ForEach-Object { $_.ToString('x2') }) -join '' | Set-Content -Path $secretFile -Encoding ASCII
}
$env:RELAY_SECRET = (Get-Content $secretFile -Raw).Trim()

# Reuse a running relay, otherwise start one on the first free port
$running = $null
if (Test-Path $portFile) {
  $existing = (Get-Content $portFile -Raw).Trim()
  if ($existing -match '^\d+$') {
    try {
      $ping = Invoke-WebRequest "http://127.0.0.1:$existing/api/v1/health" -TimeoutSec 2 -UseBasicParsing
      if ($ping.StatusCode -eq 200) { $running = $existing; Write-Log "relay already on $existing" }
    } catch { }
  }
}

if (-not $running) {
  foreach ($port in 8787..8796) {
    $inUse = $null
    try { $inUse = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue } catch { }
    if ($inUse) { continue }
    $env:HOST = '0.0.0.0'
    $env:PORT = "$port"
    $env:DATA_DIR = $dataDir
    Start-Process -FilePath $node -ArgumentList $server -WorkingDirectory $here -WindowStyle Hidden
    Start-Sleep -Milliseconds 900
    try {
      $ping = Invoke-WebRequest "http://127.0.0.1:$port/api/v1/health" -TimeoutSec 3 -UseBasicParsing
      if ($ping.StatusCode -eq 200) {
        Set-Content -Path $portFile -Value "$port" -Encoding ASCII
        $running = $port
        Write-Log "relay started on $port"
        break
      }
    } catch { }
  }
}

if (-not $running) { Write-Log 'relay failed'; exit 1 }

# --- 自愈：配置文件丢失 / 隧道 ID 与本机凭证不匹配时重建 ---
# 之前踩过的坑：重装或覆盖升级把 runtime 下的 cloudflared-config.yml 弄丢，
# 隧道没有 ingress 规则 → Cloudflare 返回 1033，公网地址整站挂掉。
$credsFile = Join-Path (Join-Path $env:USERPROFILE '.cloudflared') ($TunnelId + '.json')
$needConfig = $false
if (-not (Test-Path $cfgFile)) {
  $needConfig = $true
  Write-Log 'cloudflared-config.yml missing -> regenerating'
} else {
  $cfgText = Get-Content $cfgFile -Raw
  if ($cfgText -notmatch [regex]::Escape($TunnelId)) {
    $needConfig = $true
    Write-Log 'cloudflared-config.yml has wrong tunnel id -> regenerating'
  }
}

if ($needConfig -and (Test-Path $credsFile)) {
  $lines = @(
    "tunnel: $TunnelId",
    "credentials-file: $credsFile",
    '',
    'ingress:',
    "  - hostname: $TunnelHost",
    "    service: http://127.0.0.1:$running",
    '  - service: http_status:404',
    ''
  )
  Set-Content -Path $cfgFile -Value ($lines -join "`r`n") -Encoding UTF8
  Write-Log ("config regenerated -> port $running")
} elseif ($needConfig) {
  Write-Log ('config missing and credentials not found: ' + $credsFile)
}

# Named tunnel from local config (fixed domain, survives reboots)
if ((Test-Path $cfgFile) -and (Test-Path $cf)) {
  if (-not (Get-Process cloudflared -ErrorAction SilentlyContinue)) {
    $tunnelLog = Join-Path $here 'cloudflared-local.log'
    Start-Process -FilePath $cf -ArgumentList @('tunnel', '--config', $cfgFile, '--logfile', $tunnelLog, 'run') -WindowStyle Hidden
    Write-Log 'cloudflared started (local config)'
  }
  $m = Select-String -Path $cfgFile -Pattern 'hostname:\s*([^\s]+)' | Select-Object -First 1
  if ($m) {
    Set-Content -Path $publicFile -Value ('https://' + $m.Matches[0].Groups[1].Value) -Encoding ASCII
    Write-Log ('public url = https://' + $m.Matches[0].Groups[1].Value)
  }
}

Write-Log 'autostart done'
exit 0
