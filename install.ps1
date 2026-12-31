# Installs ASCII Anything on Windows 10 and later: https://github.com/devayanadev/ascii-anything
#   irm https://devayana.dev/install.ps1 | iex
# Puts one program in %LOCALAPPDATA%\Programs\ascii-anything and adds it to your PATH. No administrator rights.
# To remove it, delete that folder.
function Install-AsciiAnything {
    $ErrorActionPreference = 'Stop'
    $ProgressPreference = 'SilentlyContinue'
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    $url = if ($env:ASCII_ANYTHING_SOURCE) { $env:ASCII_ANYTHING_SOURCE } else { 'https://devayana.dev/ascii-anything.exe' }
    $sha = '17DD850444C715CD5D457BBDD74EA4EEF77DE160E3CF1E6EBFA6D7F7635BCF74'
    $dir = Join-Path $env:LOCALAPPDATA 'Programs\ascii-anything'
    $exe = Join-Path $dir 'ascii-anything.exe'
    $new = "$exe.new"

    New-Item -ItemType Directory -Force -Path $dir | Out-Null
    Write-Host 'Fetching ASCII Anything...'
    if (Test-Path -LiteralPath $url -ErrorAction SilentlyContinue) { Copy-Item -LiteralPath $url -Destination $new -Force }
    else { Invoke-WebRequest -Uri $url -OutFile $new -UseBasicParsing }
    if ((Get-FileHash -LiteralPath $new -Algorithm SHA256).Hash -ne $sha) {
        Remove-Item -LiteralPath $new
        throw 'The download does not match its checksum, so nothing was installed. Please try again.'
    }
    Move-Item -LiteralPath $new -Destination $exe -Force

    $path = [Environment]::GetEnvironmentVariable('Path', 'User')
    if (($path -split ';') -notcontains $dir) {
        [Environment]::SetEnvironmentVariable('Path', (@($path -split ';' | Where-Object { $_ }) + $dir) -join ';', 'User')
    }
    if (($env:Path -split ';') -notcontains $dir) { $env:Path += ";$dir" }
    Write-Host "Installed $(& $exe --version)"

    if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
        Write-Host ''
        Write-Host 'One more thing: it needs ffmpeg to read videos.'
        if ((Get-Command winget -ErrorAction SilentlyContinue) -and (Read-Host 'Install ffmpeg now with winget? (y/n)') -match '^y') {
            winget install --id Gyan.FFmpeg -e --accept-source-agreements --accept-package-agreements
            Write-Host ''
            Write-Host 'Now open a NEW terminal window and run:  ascii-anything --demo'
        } else {
            Write-Host 'Run this, then open a new terminal window:  winget install --id Gyan.FFmpeg -e'
        }
        return
    }
    Write-Host 'Try it:  ascii-anything --demo'
}
Install-AsciiAnything
