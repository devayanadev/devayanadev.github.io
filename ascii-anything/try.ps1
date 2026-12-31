# Plays every show once without installing anything:   irm https://ascii-anything.devayana.dev/try | iex
# The program goes to your temporary folder and is deleted afterwards.
function Show-AsciiAnything {
    $ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue'
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    $url = if ($env:ASCII_ANYTHING_SOURCE) { $env:ASCII_ANYTHING_SOURCE } else { 'https://ascii-anything.devayana.dev/ascii-anything.exe' }
    $exe = Join-Path ([IO.Path]::GetTempPath()) "ascii-anything-$PID.exe"
    try {
        if (Test-Path -LiteralPath $url -ErrorAction SilentlyContinue) { Copy-Item -LiteralPath $url -Destination $exe -Force }
        else { Invoke-WebRequest -Uri $url -OutFile $exe -UseBasicParsing }
        if ((Get-FileHash -LiteralPath $exe -Algorithm SHA256).Hash -ne '9CB7DACF32292B8375517A7B5C4F2672178EE6C0C92EB80D8677F87CBF8335E8') { throw 'The download does not match its checksum, so it was not run. Please try again.' }
        & $exe tour
    } finally { if (Test-Path -LiteralPath $exe) { Remove-Item -LiteralPath $exe -Force } }
    Write-Host 'Liked it? Keep it:  irm https://ascii-anything.devayana.dev/install | iex'
}
Show-AsciiAnything
