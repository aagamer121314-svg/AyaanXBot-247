param([int]$Slots = 4)
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$env:MC_HOST = 'lolsmpreunited.mcsh.gg'
$env:MC_PORT = '25565'
$env:MC_AUTH = 'offline'
$env:MC_VERSION = '1.21.11'
$env:BOT_NAMES = 'AyaanXBot1,AyaanXBot2,AyaanXBot3,AyaanXBot4'
$env:AFK_LOCK_PORT = '33917'
Set-Location $dir
for ($i = 1; $i -le $Slots; $i++) {
  $env:BOT_SLOT = "$i"
  $env:AFK_LOCK_PORT = "$(34000 + $i)"
  Start-Process -FilePath 'powershell.exe' -WindowStyle Hidden -ArgumentList @(
    '-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command',
    "`$env:MC_HOST='lolsmpreunited.mcsh.gg'; `$env:MC_PORT='25565'; `$env:MC_AUTH='offline'; `$env:MC_VERSION='1.21.11'; `$env:BOT_NAMES='AyaanXBot1,AyaanXBot2,AyaanXBot3,AyaanXBot4'; `$env:BOT_SLOT='$i'; `$env:AFK_LOCK_PORT='$(34000 + $i)'; Set-Location '$dir'; node afk.js"
  )
  Write-Output "slot $i started"
  Start-Sleep -Seconds 4
}
