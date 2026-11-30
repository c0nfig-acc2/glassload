[CmdletBinding()]
param(
    [Parameter(Mandatory)]
    [string] $PortableZip,

    [Parameter(Mandatory)]
    [ValidatePattern('\A\d{1,5}(\.\d{1,5}){1,3}\z')]
    [string] $Version,

    [Parameter(Mandatory)]
    [ValidatePattern('\A[0-9a-fA-F]{64}\z')]
    [string] $Sha256,

    [string] $IsccPath
)

$ErrorActionPreference = 'Stop'

$archive = Get-Item -LiteralPath $PortableZip
if ($archive.PSIsContainer -or $archive.Extension -ne '.zip') {
    throw 'PortableZip must point to a ZIP file.'
}
if ((Get-FileHash -LiteralPath $archive.FullName -Algorithm SHA256).Hash -ne $Sha256) {
    throw 'The portable ZIP does not match the expected SHA-256 checksum.'
}

if (-not $IsccPath) {
    $compiler = Get-Command ISCC.exe -CommandType Application -ErrorAction SilentlyContinue
    if (-not $compiler) {
        $candidates = @(
            "${env:ProgramFiles(x86)}\Inno Setup 6\ISCC.exe"
            "$env:LOCALAPPDATA\Programs\Inno Setup 6\ISCC.exe"
        )
        $compiler = $candidates | Get-Item -ErrorAction SilentlyContinue | Select-Object -First 1
    }
    if (-not $compiler) {
        throw 'Install Inno Setup 6.7 or pass the full path to ISCC.exe using -IsccPath.'
    }
    $IsccPath = $compiler.Source
    if (-not $IsccPath) { $IsccPath = $compiler.FullName }
}
$IsccPath = (Get-Item -LiteralPath $IsccPath).FullName

$output = New-Item -ItemType Directory -Force -Path (Join-Path (Split-Path $PSScriptRoot -Parent) 'dist')
$scratch = New-Item -ItemType Directory -Path (Join-Path $output.FullName ([guid]::NewGuid().ToString()))
try {
    Expand-Archive -LiteralPath $archive.FullName -DestinationPath $scratch.FullName
    $payload = Join-Path $scratch.FullName 'Glassload'
    if (-not (Test-Path -LiteralPath (Join-Path $payload 'Glassload.exe') -PathType Leaf)) {
        throw 'The ZIP must contain Glassload/Glassload.exe.'
    }

    & $IsccPath '/Qp' "/DReleaseVersion=$Version" "/DPayloadDir=$payload" "/O$($scratch.FullName)" (Join-Path $PSScriptRoot 'Glassload.iss')
    if ($LASTEXITCODE -ne 0) {
        throw "Inno Setup failed with exit code $LASTEXITCODE."
    }

    $name = "Glassload-Setup-v$Version-win64.exe"
    $installer = Join-Path $scratch.FullName $name
    $hash = (Get-FileHash -LiteralPath $installer -Algorithm SHA256).Hash.ToLowerInvariant()
    $checksum = Join-Path $scratch.FullName "$name.sha256"
    "$hash  $name" | Set-Content -LiteralPath $checksum -Encoding ascii
    Move-Item -LiteralPath $installer, $checksum -Destination $output.FullName -Force
    Get-Item -LiteralPath (Join-Path $output.FullName $name), (Join-Path $output.FullName "$name.sha256")
} finally {
    $resolvedScratch = Get-Item -LiteralPath $scratch.FullName
    if ($resolvedScratch.Parent.FullName -eq $output.FullName -and
        -not ($resolvedScratch.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
        Remove-Item -LiteralPath $resolvedScratch.FullName -Recurse -Force
    }
}
