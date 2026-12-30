# Tests the handler inside setup-mm-pathkicker.ps1 with a faked file system. Runs on any OS: pwsh windows-client/handler.test.ps1
$ErrorActionPreference = 'Stop'

$setup = Get-Content -Raw -Encoding UTF8 (Join-Path $PSScriptRoot 'setup-mm-pathkicker.ps1')
$handler = [regex]::Match($setup, "(?s)\`$Handler = @'\r?\n(.*?)\r?\n'@").Groups[1].Value
if (-not $handler) { throw 'handler not found' }
# Only the functions: the last block acts on a real link.
. ([scriptblock]::Create($handler.Substring(0, $handler.LastIndexOf("`ntry {"))))

$script:opened = $null
$script:failed = 0
function Start-Process { param($FilePath, $ArgumentList) $script:opened = "$FilePath $ArgumentList" }
function Show-Problem([string]$Text) { $script:opened = 'problem' }
function Test-Path {
    param($LiteralPath, $PathType)
    if ($LiteralPath -like '*missing*') { return $false }
    $isFile = $LiteralPath -match '\.\w+$'
    if ($PathType -eq 'Leaf') { $isFile } else { -not $isFile }
}
function Assert-Equal($Name, $Got, $Want) {
    if ($Got -cne $Want) { $script:failed++; Write-Host "FAIL ${Name}: got '$Got', want '$Want'" }
}
function New-Link([string]$Path) {
    $p = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($Path)).TrimEnd('=').Replace('+', '-').Replace('/', '_')
    "mm-pathkicker://open?p=$p&mode=select"
}

foreach ($path in 'Z:\', 'Z:\共有\見積 2026.xlsx', '\\server\share', '\\server\share\a (1).txt', 'C:\a,b\c&d.txt') {
    Assert-Equal "accepts $path" (Get-LinkPath (New-Link $path)) $path
}
# Browsers may add a slash after the host.
Assert-Equal 'accepts open/' (Get-LinkPath (New-Link 'Z:\a').Replace('open?', 'open/?')) 'Z:\a'

foreach ($path in 'calc.exe', 'Z:a', '\\server', '\\.\pipe\a', '\\?\C:\a', 'C:\a" /root,"b', 'C:\a.txt:b', 'C:\a.exe.', "C:\a.exe ",
    'C:\a\..\b', "C:\a`nb", "C:\a`n", 'https://example.com', 'shell:startup') {
    Assert-Equal "rejects $path" (Get-LinkPath (New-Link $path)) $null
}
foreach ($uri in '', 'mm-pathkicker://open', 'mm-pathkicker://open?p=', 'mm-pathkicker://open?p=A', 'mm-pathkicker://open?p=_w', 'http://open?p=Wjpc') {
    Assert-Equal "rejects link $uri" (Get-LinkPath $uri) $null
}

foreach ($case in @(
        @('Z:\dir', 'select', 'explorer.exe "Z:\dir"'),
        @('Z:\dir', 'direct', 'explorer.exe "Z:\dir"'),
        @('Z:\a.xlsx', 'select', 'explorer.exe /select,"Z:\a.xlsx"'),
        @('Z:\a.xlsx', 'direct', 'explorer.exe "Z:\a.xlsx"'),
        @('Z:\a.exe', 'direct', 'explorer.exe /select,"Z:\a.exe"'),
        @('Z:\a.PS1', 'direct', 'explorer.exe /select,"Z:\a.PS1"'),
        @('\\s\t\a.lnk', 'direct', 'explorer.exe /select,"\\s\t\a.lnk"'),
        @('Z:\missing.txt', 'select', 'problem'))) {
    $script:opened = $null
    Open-Path $case[0] $case[1]
    Assert-Equal "$($case[1]) $($case[0])" $script:opened $case[2]
}

if ($script:failed) { exit 1 }
Write-Host 'handler tests passed'
