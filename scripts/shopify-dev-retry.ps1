# Shopify Theme Dev 重试脚本
# 处理 502、ECONNRESET 等临时性网络/服务端错误

param(
    [int]$MaxRetries = 8,
    [int]$InitialDelaySeconds = 10
)

$Store = "level8-group.myshopify.com"
$DevArgs = @(
    "theme", "dev",
    "--store", $Store,
    "--port", "9292",
    "--live-reload", "full-page",
    "--verbose"
)

function Test-StoreReachable {
    try {
        $response = Invoke-WebRequest -Uri "https://$Store/" -Method Head -TimeoutSec 30 -UseBasicParsing
        return $response.StatusCode -ge 200 -and $response.StatusCode -lt 500
    } catch {
        return $false
    }
}

$retries = 0
$success = $false

while (-not $success -and $retries -lt $MaxRetries) {
    if ($retries -gt 0) {
        $delay = [Math]::Min($InitialDelaySeconds * [Math]::Pow(2, $retries - 1), 120)
        Write-Host "[重试 $retries/$MaxRetries] 等待 $delay 秒后重试..." -ForegroundColor Yellow
        Start-Sleep -Seconds $delay
    }

    if (-not (Test-StoreReachable)) {
        Write-Host "店铺 $Store 暂不可达，稍后重试..." -ForegroundColor Yellow
        $retries++
        continue
    }

    Write-Host "正在启动 Shopify Theme Dev ($Store)..." -ForegroundColor Cyan

    & shopify @DevArgs
    $exitCode = $LASTEXITCODE

    if ($exitCode -eq 0) {
        $success = $true
        Write-Host "Shopify Theme Dev 已退出（正常结束）" -ForegroundColor Green
    } else {
        $retries++
        Write-Host "命令失败，退出代码: $exitCode" -ForegroundColor Red

        if ($retries -ge $MaxRetries) {
            Write-Host "`n错误: 已达到最大重试次数 ($MaxRetries)。" -ForegroundColor Red
            Write-Host "`n常见原因: 网络不稳定、Shopify 临时 502/500、初始同步超时" -ForegroundColor Yellow
            Write-Host "1. 检查网络 / 关闭 VPN 后重试" -ForegroundColor White
            Write-Host "2. 查看状态: https://status.shopify.com" -ForegroundColor White
            Write-Host "3. 重新认证: shopify auth logout && shopify auth login" -ForegroundColor White
            exit 1
        }
    }
}
