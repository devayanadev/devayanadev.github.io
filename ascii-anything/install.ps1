# Installs ASCII Anything on Windows 10 and later:   irm https://ascii-anything.devayana.dev/install | iex
# Puts one program in %LOCALAPPDATA%\Programs\ascii-anything and adds it to your PATH. No administrator rights.
# To remove it, delete that folder.
function Install-AsciiAnything {
    $ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue'
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    $url = if ($env:ASCII_ANYTHING_SOURCE) { $env:ASCII_ANYTHING_SOURCE } else { 'https://ascii-anything.devayana.dev/ascii-anything.exe' }
    $sha = '9CB7DACF32292B8375517A7B5C4F2672178EE6C0C92EB80D8677F87CBF8335E8'
    $dir = Join-Path $env:LOCALAPPDATA 'Programs\ascii-anything'; $exe = Join-Path $dir 'ascii-anything.exe'; $new = "$exe.new"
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
    Write-Host ''
    Write-Host 'Try these now:'
    Write-Host '  ascii-anything new-year'
    Write-Host '  ascii-anything tour'
    if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
        Write-Host ''
        Write-Host 'To play your own videos and pictures, add ffmpeg, then open a new window:'
        Write-Host '  winget install --id Gyan.FFmpeg -e'
    }
}
Install-AsciiAnything
