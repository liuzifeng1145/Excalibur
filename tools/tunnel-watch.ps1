# 隧道 / 中继健康看门狗
# 每 5 分钟检查一次公网可达性，连续 3 次失败弹托盘提示并写日志
$ErrorActionPreference = 'SilentlyContinue'

$root = Split-Path -Parent $PSScriptRoot
$logDir = Join-Path $env:LOCALAPPDATA 'Excαlibur'
New-Item -ItemType Directory -Path $logDir -Force | Out-Null
$log = Join-Path $logDir 'health.log'
$stateFile = Join-Path $logDir 'health.state'

function Write-Log([string]$msg) {
    $line = (Get-Date).ToString('yyyy-MM-dd HH:mm:ss') + '  ' + $msg
    Add-Content -Path $log -Value $line -Encoding UTF8
}

function Test-Url([string]$url) {
    try {
        $r = Invoke-WebRequest -Uri $url -Method Get -TimeoutSec 15 -UseBasicParsing
        return ($r.StatusCode -ge 200 -and $r.StatusCode -lt 400)
    } catch {
        return $false
    }
}

function Notify([string]$title, [string]$text) {
    Add-Type -AssemblyName System.Windows.Forms
    $ni = New-Object System.Windows.Forms.NotifyIcon
    $ni.Icon = [System.Drawing.SystemIcons]::Warning
    $ni.Visible = $true
    $ni.ShowBalloonTip(8000, $title, $text, [System.Windows.Forms.ToolTipIcon]::Warning)
    Start-Sleep -Seconds 6
    $ni.Dispose()
}

$checks = @{
    'relay' = 'https://relay.liuzifeng.top/api/v1/health'
    'site'  = 'https://site.liuzifeng.top/'
}

$fails = 0
$results = @()
foreach ($k in $checks.Keys) {
    $ok = Test-Url $checks[$k]
    $results += ('{0}={1}' -f $k, $(if ($ok) { 'up' } else { 'down' }))
    if (-not $ok) { $fails++ }
}

# 读取历史连续失败次数
$prev = 0
if (Test-Path $stateFile) {
    $raw = Get-Content $stateFile -Raw
    if ($raw -match '(\d+)') { $prev = [int]$Matches[1] }
}

if ($fails -eq 0) {
    if ($prev -gt 0) { Write-Log ('RECOVERED after ' + $prev + ' failures') }
    Set-Content -Path $stateFile -Value '0' -Encoding UTF8
    Write-Log ('OK ' + ($results -join ' '))
} else {
    $count = $prev + 1
    Set-Content -Path $stateFile -Value ([string]$count) -Encoding UTF8
    Write-Log ('FAIL(' + $count + ') ' + ($results -join ' '))
    if ($count -ge 3) {
        Notify 'Excαlibur 离线告警' ('隧道连续 ' + $count + ' 次不可达：' + ($results -join ' '))
        Set-Content -Path $stateFile -Value '0' -Encoding UTF8
    }
}
