#Requires -Version 5.1
# Registers the mm-pathkicker:// links of the Path Kicker plugin for the current user.
# No administrator rights needed. Run it through setup-mm-pathkicker.bat.
# This file must stay UTF-8 with a BOM: Windows PowerShell 5.1 misreads the Japanese texts without it.
param([switch]$Uninstall)

$ErrorActionPreference = 'Stop'

$InstallDir = Join-Path $env:LOCALAPPDATA 'MattermostPathKicker'
$HandlerPath = Join-Path $InstallDir 'handler.ps1'
$RegRoot = 'HKCU:\Software\Classes\mm-pathkicker'

if ($Uninstall) {
    if (Test-Path $RegRoot) { Remove-Item -Path $RegRoot -Recurse -Force }
    if (Test-Path $InstallDir) { Remove-Item -Path $InstallDir -Recurse -Force }
    Write-Host 'リンクの登録を解除しました。'
    exit 0
}

# Runs on every click. Any website can open these links, so it trusts nothing in them.
$Handler = @'
param([string]$Uri)

$ErrorActionPreference = 'Stop'

# Types that "direct" mode never opens, because opening them runs code.
$Runnable = @(
    '.appref-ms', '.application', '.appx', '.appxbundle', '.bat', '.chm', '.cmd', '.com', '.cpl', '.diagcab',
    '.exe', '.gadget', '.hta', '.inf', '.ins', '.iso', '.jar', '.jnlp', '.js', '.jse', '.library-ms', '.lnk',
    '.mde', '.msc', '.msi', '.msix', '.msixbundle', '.msp', '.mst', '.pif', '.ps1', '.ps1xml', '.psc1', '.psd1',
    '.psm1', '.py', '.pyw', '.rdp', '.reg', '.scf', '.scr', '.search-ms', '.settingcontent-ms', '.sh', '.url',
    '.vb', '.vbe', '.vbs', '.vhd', '.vhdx', '.website', '.ws', '.wsc', '.wsf', '.wsh', '.xll'
)

function Show-Problem([string]$Text) {
    Add-Type -AssemblyName System.Windows.Forms
    [void][System.Windows.Forms.MessageBox]::Show($Text, 'Path Kicker')
}

# Returns the path in the link, or $null when it isn't a plain drive or shared-folder path.
function Get-LinkPath([string]$Uri) {
    if ($Uri -notmatch '^mm-pathkicker://open/?\?p=([A-Za-z0-9_-]+)(?:&|$)') { return $null }
    $base64 = $Matches[1].Replace('-', '+').Replace('_', '/')
    $base64 += '=' * ((4 - $base64.Length % 4) % 4)
    try {
        $path = (New-Object System.Text.UTF8Encoding($false, $true)).GetString([Convert]::FromBase64String($base64))
    } catch {
        return $null
    }

    if ($path.Length -gt 1024 -or $path -match '[\x00-\x1F<>"|?*]') { return $null }
    # Windows drops a dot or space at the end of a name, which would hide the real file type.
    if ($path -match '[. ](\\|\z)') { return $null }
    if ($path -match '\A[A-Za-z]:\\[^:]*\z' -or $path -match '\A\\\\[^\\: ]+\\[^\\:]+(\\[^:]*)?\z') { return $path }
    return $null
}

function Open-Path([string]$Path, [string]$Mode) {
    if (Test-Path -LiteralPath $Path -PathType Container) {
        Start-Process -FilePath 'explorer.exe' -ArgumentList ('"' + $Path + '"')
    } elseif (Test-Path -LiteralPath $Path -PathType Leaf) {
        $type = [System.IO.Path]::GetExtension($Path)
        if ($Mode -eq 'direct' -and $type -and $Runnable -notcontains $type) {
            Start-Process -FilePath 'explorer.exe' -ArgumentList ('"' + $Path + '"')
        } else {
            Start-Process -FilePath 'explorer.exe' -ArgumentList ('/select,"' + $Path + '"')
        }
    } else {
        Show-Problem ("見つかりません。移動や削除がされたか、開く権限がない可能性があります。`n`n" + $Path)
    }
}

try {
    $path = Get-LinkPath $Uri
    if ($null -eq $path) {
        Show-Problem 'このリンクは開けません。'
        exit 1
    }
    $mode = 'select'
    if ($Uri -match '&mode=direct(&|$)') { $mode = 'direct' }
    Open-Path $path $mode
} catch {
    Show-Problem ('開けませんでした。' + "`n`n" + $_.Exception.Message)
    exit 1
}
'@

New-Item -Path $InstallDir -ItemType Directory -Force | Out-Null
[System.IO.File]::WriteAllText($HandlerPath, $Handler, (New-Object System.Text.UTF8Encoding($true)))

$command = 'powershell.exe -NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File "' + $HandlerPath + '" "%1"'
New-Item -Path "$RegRoot\shell\open\command" -Force | Out-Null
Set-ItemProperty -Path $RegRoot -Name '(Default)' -Value 'URL:Mattermost Path Kicker'
New-ItemProperty -Path $RegRoot -Name 'URL Protocol' -Value '' -PropertyType String -Force | Out-Null
Set-ItemProperty -Path "$RegRoot\shell\open\command" -Name '(Default)' -Value $command

Write-Host 'リンクを登録しました。'
