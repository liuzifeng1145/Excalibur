# 把 Excαlibur 推送到 Gitee（或任意 git 托管）
# 用法：
#   .\tools\push-gitee.ps1 -Repo "https://gitee.com/你的用户名/Excalibur.git" -Token "你的私人令牌"
# 令牌在 Gitee：设置 → 私人令牌 → 生成新令牌（勾选 projects 权限）
param(
    [Parameter(Mandatory = $true)][string]$Repo,
    [Parameter(Mandatory = $true)][string]$Token,
    [string]$Branch = "main"
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

# 把令牌塞进 URL 完再推，避免明文留在 git config 里
$authed = $Repo -replace 'https://', ("https://" + [uri]::EscapeDataString($Token) + "@")

Write-Host "推送到 $Repo ..." -ForegroundColor Cyan
& git push $authed "HEAD:$Branch" --force
if ($LASTEXITCODE -ne 0) { throw "推送失败（检查令牌权限是否包含 projects）" }

& git remote remove gitee 2>$null
& git remote add gitee $Repo
Write-Host "完成：remote 'gitee' 已添加（不含令牌）" -ForegroundColor Green
Write-Host "以后可以直接： git push gitee main" -ForegroundColor Green
