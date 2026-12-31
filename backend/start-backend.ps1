
$ErrorActionPreference = "Stop"

Set-Location $PSScriptRoot

$env:DB_USERNAME = "resq_app"

$credential = Get-Credential `
    -UserName "resq_app" `
    -Message "Enter your ResQ MySQL application password"

if (-not $credential) {
    throw "Database credentials are required."
}

$env:DB_PASSWORD = $credential.GetNetworkCredential().Password

try {
    if (-not $env:JWT_SECRET) {

        $key = New-Object byte[] 32

        $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()

        try {
            $rng.GetBytes($key)
            $env:JWT_SECRET = [Convert]::ToBase64String($key)
        }
        finally {
            $rng.Dispose()
            [Array]::Clear($key, 0, $key.Length)
        }
    }

    Write-Host "Starting ResQ Live backend..." -ForegroundColor Cyan
    Write-Host "Database user: $env:DB_USERNAME"
    Write-Host "Password configured: $([bool]$env:DB_PASSWORD)"
    Write-Host "JWT secret configured: $([bool]$env:JWT_SECRET)"

    mvn spring-boot:run
}
finally {
    Remove-Item Env:DB_PASSWORD -ErrorAction SilentlyContinue
    Remove-Item Env:DB_USERNAME -ErrorAction SilentlyContinue
    Remove-Item Env:JWT_SECRET -ErrorAction SilentlyContinue
    Remove-Variable credential -ErrorAction SilentlyContinue
}
