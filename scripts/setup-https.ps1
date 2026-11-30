$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$environmentPath = Join-Path $root ".env"
$certificateDirectory = Join-Path $root "certs"
$rootCertificatePath = Join-Path $certificateDirectory "student-learning-hub-root.cer"
$serverPfxPath = Join-Path $certificateDirectory "server.pfx"
$authoritySubject = "CN=Student Learning Hub Local Development CA"

$environmentLines = @()
if (Test-Path $environmentPath) {
    $environmentLines = @(Get-Content $environmentPath)
}
$hostLine = $environmentLines | Where-Object { $_ -match '^\s*HOST=' } | Select-Object -First 1
$listenHost = "127.0.0.1"
if ($hostLine -match '^\s*HOST=(.+?)\s*$') {
    $listenHost = $Matches[1].Trim('"').Trim("'")
}

$ca = Get-ChildItem Cert:\CurrentUser\My |
    Where-Object {
        $_.Subject -eq $authoritySubject -and
        $_.HasPrivateKey -and
        $_.NotAfter -gt (Get-Date).AddDays(30)
    } |
    Sort-Object NotAfter -Descending |
    Select-Object -First 1

if (-not $ca) {
    $ca = New-SelfSignedCertificate `
        -Subject $authoritySubject `
        -CertStoreLocation Cert:\CurrentUser\My `
        -KeyAlgorithm RSA `
        -KeyLength 3072 `
        -HashAlgorithm SHA256 `
        -KeyUsage CertSign, CRLSign, DigitalSignature `
        -KeyExportPolicy NonExportable `
        -NotAfter (Get-Date).AddYears(5) `
        -TextExtension @("2.5.29.19={critical}{text}ca=TRUE&pathlength=0")
}

New-Item -ItemType Directory -Path $certificateDirectory -Force | Out-Null
Export-Certificate -Cert $ca -FilePath $rootCertificatePath -Force | Out-Null

$trustedRoot = Get-ChildItem Cert:\CurrentUser\Root |
    Where-Object { $_.Thumbprint -eq $ca.Thumbprint } |
    Select-Object -First 1
if (-not $trustedRoot) {
    Import-Certificate -FilePath $rootCertificatePath -CertStoreLocation Cert:\CurrentUser\Root | Out-Null
}

$address = $null
$subjectAlternativeName = "2.5.29.17={text}"
if ([System.Net.IPAddress]::TryParse($listenHost, [ref]$address)) {
    $subjectAlternativeName += "IPAddress=$listenHost"
} else {
    $subjectAlternativeName += "DNS=$listenHost"
}
$subjectAlternativeName += "&IPAddress=127.0.0.1&DNS=localhost"
$randomPassword = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($randomPassword)
$pfxPassphrase = [System.BitConverter]::ToString($randomPassword).Replace("-", "").ToLowerInvariant()
$securePassphrase = ConvertTo-SecureString -String $pfxPassphrase -Force -AsPlainText
$serverCertificate = New-SelfSignedCertificate `
    -Type Custom `
    -Subject "CN=Student Learning Hub HTTPS" `
    -Signer $ca `
    -CertStoreLocation Cert:\CurrentUser\My `
    -KeyAlgorithm RSA `
    -KeyLength 2048 `
    -HashAlgorithm SHA256 `
    -KeyUsage DigitalSignature, KeyEncipherment `
    -KeyExportPolicy Exportable `
    -NotAfter (Get-Date).AddYears(2) `
    -TextExtension @(
        $subjectAlternativeName,
        "2.5.29.19={critical}{text}ca=FALSE",
        "2.5.29.37={text}1.3.6.1.5.5.7.3.1"
    )
Export-PfxCertificate -Cert $serverCertificate -FilePath $serverPfxPath -Password $securePassphrase | Out-Null

$environmentLines = @($environmentLines | Where-Object {
    $_ -notmatch '^\s*TLS_PFX_PATH=' -and $_ -notmatch '^\s*TLS_PFX_PASSPHRASE='
})
$environmentLines += "TLS_PFX_PATH=certs/server.pfx"
$environmentLines += "TLS_PFX_PASSPHRASE=$pfxPassphrase"
[System.IO.File]::WriteAllText(
    $environmentPath,
    ($environmentLines -join "`r`n") + "`r`n",
    [System.Text.UTF8Encoding]::new($false)
)

Write-Output "HTTPS certificate created and trusted for the current Windows user."
Write-Output "Copy certs\student-learning-hub-root.cer securely to other devices and trust it there."
Write-Output "Server certificate is valid for $listenHost, localhost, and 127.0.0.1."
